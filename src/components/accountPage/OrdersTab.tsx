"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card/card"
import { Button } from "@/components/common/Button/Button"
import { Badge } from "@/components/common/Badge/Badge"
import { Package, X, ShoppingBag, Clock, ExternalLink, CreditCard, MapPin, Loader2, ChevronDown } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"
import { useQueryClient } from "@tanstack/react-query"
import { useNotifications } from "@/hooks/useNotifications"
import { addToCartApi } from "@/services/cartService"
import { getOrderById, normalizeOrder, getOrders, extractOrdersList, extractPagination } from "@/services/orderService"
import type { Order } from "@/types"

interface OrdersTabProps {
  orders: Order[]
  pagination?: { page: number; limit: number; total: number; pages: number } | null
  isArabic: boolean
  getStatusColor: (status: string) => string
  handleCancelOrder?: (orderId: string) => void
  handleReorder?: (order: Order) => void
  loading?: boolean
}

function formatOrderDate(dateStr?: string, isArabic?: boolean): string {
  if (!dateStr) return 'N/A'
  try {
    const formatted = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T')
    const d = new Date(formatted)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleString(isArabic ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

export default function OrdersTab({
  orders = [],
  pagination = null,
  isArabic,
  getStatusColor,
  handleCancelOrder,
  handleReorder,
  loading = false,
}: OrdersTabProps) {
  const router = useRouter()
  const locale = useLocale()
  const { notify } = useNotifications()
  const queryClient = useQueryClient()

  const [allOrders, setAllOrders] = useState<Order[]>(orders || [])
  const [currentPage, setCurrentPage] = useState<number>(pagination?.page || 1)
  const [totalPages, setTotalPages] = useState<number>(pagination?.pages || 1)
  const [hasMore, setHasMore] = useState<boolean>(
    Boolean(pagination ? pagination.page < pagination.pages : orders && orders.length >= 10)
  )
  const [loadingMore, setLoadingMore] = useState(false)
  const [reorderingId, setReorderingId] = useState<string | number | null>(null)

  const [showOrderDetails, setShowOrderDetails] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [loadingDetails, setLoadingDetails] = useState(false)

  // Keep allOrders in sync when initial orders prop changes
  useEffect(() => {
    if (Array.isArray(orders) && orders.length > 0) {
      setAllOrders(prev => {
        // If we already loaded more pages (e.g. page 2), preserve the list
        if (prev.length > orders.length && currentPage > 1) {
          return prev
        }
        return orders
      })
    }
  }, [orders, currentPage])

  // Sync pagination information
  useEffect(() => {
    if (pagination) {
      setCurrentPage(pagination.page)
      setTotalPages(pagination.pages)
      setHasMore(pagination.page < pagination.pages)
    } else if (orders.length >= 10) {
      setHasMore(true)
    }
  }, [pagination, orders.length])

  // Load more orders (pagination)
  const handleLoadMore = async () => {
    if (loadingMore) return
    setLoadingMore(true)
    try {
      const nextPage = currentPage + 1
      const res = await getOrders(nextPage, 10)
      const newOrders = extractOrdersList(res)
      const pag = extractPagination(res)

      if (newOrders.length > 0) {
        setAllOrders(prev => {
          const existingIds = new Set(prev.map(o => String(o.id || o.order_id)))
          const uniqueNew = newOrders.filter(o => !existingIds.has(String(o.id || o.order_id)))
          return [...prev, ...uniqueNew]
        })
        setCurrentPage(nextPage)
      }

      if (pag) {
        setTotalPages(pag.pages)
        setHasMore(nextPage < pag.pages)
      } else {
        setHasMore(newOrders.length >= 10)
      }
    } catch (err) {
      console.error('Failed to load more orders:', err)
      notify('error', isArabic ? 'فشل تحميل المزيد من الطلبات' : 'Failed to load more orders')
    } finally {
      setLoadingMore(false)
    }
  }

  // Handle reorder (fetch full items if needed, add to cart via API, invalidate cart, redirect)
  const executeReorder = async (order: any) => {
    if (handleReorder) {
      // If parent provided custom handler, run it or support both
      try {
        const orderId = order.id || order.order_id
        setReorderingId(orderId)
        await handleReorder(order)
      } finally {
        setReorderingId(null)
      }
      return
    }

    const orderId = order.id || order.order_id
    setReorderingId(orderId)

    try {
      let itemsToReorder = order.items || []
      if (!itemsToReorder || itemsToReorder.length === 0) {
        const res = await getOrderById(orderId)
        const fullData = res?.data?.order || res?.data || res
        itemsToReorder = fullData?.items || []
      }

      if (!itemsToReorder || itemsToReorder.length === 0) {
        notify('error', isArabic ? 'لا توجد منتجات في هذا الطلب لإعادة طلبها' : 'No items found in this order')
        return
      }

      for (const item of itemsToReorder) {
        const prodId = item.product_id || item.id
        const qty = Number(item.quantity) || 1
        if (prodId) {
          await addToCartApi({
            product_id: Number(prodId),
            quantity: qty,
          })
        }
      }

      queryClient.invalidateQueries({ queryKey: ['cart'] })
      notify('success', isArabic ? 'تمت إضافة منتجات الطلب إلى السلة بنجاح' : 'Order items added to cart successfully')
      router.push(`/${locale}/cart`)
    } catch (err) {
      console.error('Reorder error:', err)
      notify('error', isArabic ? 'حدث خطأ أثناء إعادة الطلب' : 'Failed to reorder items')
    } finally {
      setReorderingId(null)
    }
  }

  const handleOpenDetails = async (order: any) => {
    setSelectedOrder(order)
    setShowOrderDetails(true)

    // If order already has items array populated, no need to refetch
    if (order.items && order.items.length > 0) {
      return
    }

    setLoadingDetails(true)
    try {
      const res = await getOrderById(order.id || order.order_id)
      const fullData = res?.data?.order || res?.data || res
      if (fullData) {
        setSelectedOrder(normalizeOrder(fullData))
      }
    } catch (err) {
      console.warn('Failed to fetch full order details:', err)
    } finally {
      setLoadingDetails(false)
    }
  }

  const safeOrders = allOrders.length > 0 ? allOrders : (Array.isArray(orders) ? orders : [])

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{isArabic ? 'سجل الطلبات' : 'Order History'}</CardTitle>
          <span className="text-xs text-gray-500 font-medium">
            {isArabic ? `${safeOrders.length} طلب` : `${safeOrders.length} Orders`}
          </span>
        </CardHeader>
        <CardContent>
          {loading && safeOrders.length === 0 ? (
            <div className="space-y-4 py-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="p-6 border border-gray-100 rounded-2xl animate-pulse bg-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-xl" />
                    <div className="space-y-2">
                      <div className="h-4 w-28 bg-gray-200 rounded" />
                      <div className="h-3 w-40 bg-gray-200 rounded" />
                    </div>
                  </div>
                  <div className="h-8 w-24 bg-gray-200 rounded-lg" />
                </div>
              ))}
            </div>
          ) : safeOrders.length === 0 ? (
            <div className="text-center py-14 px-4">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-secondary/20">
                <Package className="w-8 h-8 text-secondary" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {isArabic ? 'لا توجد طلبات سابقة' : 'No Orders Yet'}
              </h3>
              <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6 leading-relaxed">
                {isArabic
                  ? 'لم تقم بإنشاء أي طلبات حتى الآن. استكشف قائمتنا واطلب أشهى المأكولات!'
                  : "You haven't placed any orders yet. Explore our menu and start ordering!"}
              </p>
              <Button
                onClick={() => router.push(`/${locale}/shop`)}
                className="bg-secondary hover:bg-primary text-white font-medium px-6 py-2 rounded-full cursor-pointer shadow-md transition-all duration-200"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                {isArabic ? 'تصفح المنيو والطلب الآن' : 'Browse Menu & Order Now'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {safeOrders.map((order: any) => {
                const orderId = order.id || order.order_id || order.order_number
                const itemsCount = order.items_count !== undefined ? order.items_count : (order.items || []).length
                const totalNum = typeof order.total === 'number' ? order.total : (parseFloat(order.total) || 0)
                const dateStr = order.created_at || order.createdAt || order.date_created || ''
                const isReorderingThis = String(reorderingId) === String(orderId)

                return (
                  <div
                    key={orderId}
                    className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 border border-gray-200 rounded-2xl gap-4 hover:border-secondary/40 transition-colors bg-white shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center shrink-0 border border-secondary/20">
                        <Package className="w-6 h-6 text-secondary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-gray-900">
                            {isArabic ? `طلب #${orderId}` : `Order #${orderId}`}
                          </p>
                          <Badge className={`${getStatusColor(order.status)} text-[11px] px-2 py-0.5`}>
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>{formatOrderDate(dateStr, isArabic)}</span>
                        </p>
                        <p className="text-xs font-semibold text-gray-700 mt-1">
                          {isArabic
                            ? `${itemsCount} ${itemsCount === 1 ? 'منتج' : 'منتجات'} • ${order.currency || 'EGP'} ${totalNum.toFixed(2)}`
                            : `${itemsCount} items • ${order.currency || 'EGP'} ${totalNum.toFixed(2)}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-transparent text-xs cursor-pointer border-gray-200 hover:border-secondary flex items-center gap-1"
                        onClick={() => handleOpenDetails(order)}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {isArabic ? 'عرض التفاصيل' : 'View Details'}
                      </Button>

                      {order.status === 'processing' && handleCancelOrder && (
                        <Button
                          variant="destructive"
                          size="sm"
                          className="text-xs cursor-pointer"
                          onClick={() => handleCancelOrder(orderId)}
                        >
                          {isArabic ? 'إلغاء' : 'Cancel'}
                        </Button>
                      )}

                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isReorderingThis}
                        className="text-xs cursor-pointer text-white flex items-center gap-1.5 min-w-[95px] justify-center bg-secondary hover:bg-secondary/90 shadow-sm"
                        onClick={() => executeReorder(order)}
                      >
                        {isReorderingThis ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>{isArabic ? 'جاري الإضافة...' : 'Adding...'}</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>{isArabic ? 'إعادة الطلب' : 'Reorder'}</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )
              })}

              {/* Load More Button (Pagination) */}
              {hasMore && (
                <div className="text-center pt-6 pb-2">
                  <Button
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    variant="outline"
                    className="border-secondary text-secondary hover:bg-secondary hover:text-white px-8 py-2.5 rounded-full text-xs md:text-sm font-bold transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md flex items-center gap-2 mx-auto"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{isArabic ? 'جاري تحميل المزيد...' : 'Loading More...'}</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>{isArabic ? 'شاهد المزيد من الطلبات' : 'View More Orders'}</span>
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Details Modal */}
      <AnimatePresence>
        {showOrderDetails && selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setShowOrderDetails(false)}
                className="absolute top-5 right-5 p-1 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center border border-secondary/20">
                  <Package className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <h3 className="text-xl text-gray-900 font-bold">
                    {isArabic
                      ? `طلب رقم #${selectedOrder.id || selectedOrder.order_id}`
                      : `Order #${selectedOrder.id || selectedOrder.order_id}`}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {formatOrderDate(selectedOrder.created_at || selectedOrder.createdAt, isArabic)}
                  </p>
                </div>
              </div>

              {loadingDetails ? (
                <div className="py-12 flex flex-col items-center justify-center text-gray-500 gap-2">
                  <Loader2 className="w-8 h-8 text-secondary animate-spin" />
                  <p className="text-sm font-medium">{isArabic ? 'جاري جلب تفاصيل المنتجات...' : 'Loading order items...'}</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-gray-400 block mb-1">{isArabic ? 'الحالة' : 'Status'}</span>
                      <Badge className={getStatusColor(selectedOrder.status)}>{selectedOrder.status}</Badge>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-gray-400 block mb-1">{isArabic ? 'طريقة الدفع' : 'Payment'}</span>
                      <span className="font-semibold text-gray-800 flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-secondary" />
                        {selectedOrder.payment_method_title || selectedOrder.paymentMethod || 'N/A'}
                      </span>
                    </div>

                    {selectedOrder.shippingMethod && (
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <span className="text-gray-400 block mb-1">{isArabic ? 'نوع الاستلام' : 'Fulfillment'}</span>
                        <span className="font-semibold text-gray-800">{selectedOrder.shippingMethod}</span>
                      </div>
                    )}

                    {selectedOrder.address && selectedOrder.address !== 'N/A' && (
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 col-span-2">
                        <span className="text-gray-400 block mb-1">{isArabic ? 'العنوان' : 'Address'}</span>
                        <span className="font-semibold text-gray-800 flex items-start gap-1">
                          <MapPin className="w-3.5 h-3.5 text-secondary shrink-0 mt-0.5" />
                          <span>{selectedOrder.address}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mb-2 text-sm font-bold text-gray-900">
                    {isArabic ? 'عناصر الطلب:' : 'Order Items:'}
                  </div>

                  <ul className="mb-4 divide-y divide-gray-100 max-h-56 overflow-y-auto">
                    {((selectedOrder.items as any[]) || []).length === 0 ? (
                      <li className="py-4 text-center text-xs text-gray-400">
                        {isArabic ? 'لا توجد عناصر لعرضها' : 'No items to display'}
                      </li>
                    ) : (
                      ((selectedOrder.items as any[]) || []).map((item: any, idx: number) => {
                        const itemPrice = typeof item.price === 'number' ? item.price : (parseFloat(item.price) || 0)
                        const itemQty = Number(item.quantity) || 1
                        const itemSubtotal = typeof item.subtotal === 'number'
                          ? item.subtotal
                          : (parseFloat(item.subtotal || item.total) || itemPrice * itemQty)

                        return (
                          <li key={item.item_id || item.id || idx} className="py-3 flex items-center justify-between text-xs gap-3">
                            <div className="flex items-center gap-3">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-100 shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                                  <Package className="w-6 h-6" />
                                </div>
                              )}
                              <div>
                                <p className="font-bold text-gray-800">{item.name || 'Item'}</p>
                                <p className="text-gray-400 text-[11px] mt-0.5">
                                  {itemQty} x {selectedOrder.currency || 'EGP'} {itemPrice.toFixed(2)}
                                </p>
                              </div>
                            </div>
                            <span className="font-bold text-gray-900 shrink-0">
                              {selectedOrder.currency || 'EGP'} {itemSubtotal.toFixed(2)}
                            </span>
                          </li>
                        )
                      })
                    )}
                  </ul>

                  <div className="pt-3 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
                    {Number(selectedOrder.subtotal) > 0 && (
                      <div className="flex justify-between">
                        <span>{isArabic ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                        <span>{selectedOrder.currency || 'EGP'} {Number(selectedOrder.subtotal).toFixed(2)}</span>
                      </div>
                    )}
                    {Number(selectedOrder.shipping) > 0 && (
                      <div className="flex justify-between">
                        <span>{isArabic ? 'خدمة التوصيل:' : 'Delivery Fee:'}</span>
                        <span>{selectedOrder.currency || 'EGP'} {Number(selectedOrder.shipping).toFixed(2)}</span>
                      </div>
                    )}
                    {Number(selectedOrder.tax) > 0 && (
                      <div className="flex justify-between">
                        <span>{isArabic ? 'الضريبة:' : 'Tax:'}</span>
                        <span>{selectedOrder.currency || 'EGP'} {Number(selectedOrder.tax).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-sm font-bold text-gray-900">
                      <span>{isArabic ? 'الإجمالي النهائي:' : 'Final Total:'}</span>
                      <span className="text-primary text-base font-extrabold">
                        {selectedOrder.currency || 'EGP'} {Number(selectedOrder.total || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Reorder Button inside Modal Footer */}
                  <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs cursor-pointer"
                      onClick={() => setShowOrderDetails(false)}
                    >
                      {isArabic ? 'إغلاق' : 'Close'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={String(reorderingId) === String(selectedOrder.id || selectedOrder.order_id)}
                      className="text-xs cursor-pointer text-white flex items-center gap-1.5 px-4 bg-secondary hover:bg-secondary/90 shadow-sm"
                      onClick={() => executeReorder(selectedOrder)}
                    >
                      {String(reorderingId) === String(selectedOrder.id || selectedOrder.order_id) ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{isArabic ? 'جاري الإضافة...' : 'Adding...'}</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>{isArabic ? 'إعادة طلب هذه المنتجات' : 'Reorder Items'}</span>
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}