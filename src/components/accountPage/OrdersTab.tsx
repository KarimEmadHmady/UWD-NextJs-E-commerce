"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card/card"
import { Button } from "@/components/common/Button/Button"
import { Badge } from "@/components/common/Badge/Badge"
import { Package, X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import type { Order } from "@/types"

interface OrdersTabProps {
  orders: Order[]
  isArabic: boolean
  getStatusColor: (status: string) => string
  handleCancelOrder: (orderId: string) => void
  handleReorder: (order: Order) => void
}

export default function OrdersTab({
  orders,
  isArabic,
  getStatusColor,
  handleCancelOrder,
  handleReorder,
}: OrdersTabProps) {
  const [showOrderDetails, setShowOrderDetails] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{isArabic ? 'سجل الطلبات' : 'Order History'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {orders.map((order: any) => (
              <div
                key={order.id}
                className="flex flex-col md:flex-row items-center justify-between p-6 border border-gray-200 rounded-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <Package className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{order.id}</p>
                    <p className="text-sm text-gray-600">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {isArabic
                        ? `${order.items.length} منتج • EGP ${order.total.toFixed(2)}`
                        : `${order.items.length} items • EGP ${order.total.toFixed(2)}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-transparent cursor-pointer"
                    onClick={() => { setSelectedOrder(order); setShowOrderDetails(true) }}
                  >
                    {isArabic ? 'عرض التفاصيل' : 'View Details'}
                  </Button>
                  {order.status === 'processing' && (
                    <Button
                      variant="destructive"
                      size="sm"
                      className="cursor-pointer"
                      onClick={() => handleCancelOrder(order.id)}
                    >
                      {isArabic ? 'إلغاء' : 'Cancel'}
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() => handleReorder(order)}
                  >
                    {isArabic ? 'إعادة الطلب' : 'Reorder'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Order Details Modal */}
      <AnimatePresence>
        {showOrderDetails && selectedOrder && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-6 relative"
            >
              <button
                className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
                onClick={() => setShowOrderDetails(false)}
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>
              <h2 className="text-2xl text-black font-bold mb-2">
                {isArabic ? `طلب رقم #${selectedOrder.id}` : `Order #${selectedOrder.id}`}
              </h2>
              <div className="mb-2 text-sm text-gray-600">
                {isArabic ? 'التاريخ:' : 'Date:'}{' '}
                {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'N/A'}
              </div>
              <div className="mb-2 text-sm text-gray-600">
                {isArabic ? 'الحالة:' : 'Status:'}{' '}
                <Badge className={getStatusColor(selectedOrder.status)}>{selectedOrder.status}</Badge>
              </div>
              <div className="mb-2 text-sm text-gray-600">
                {isArabic ? 'الدفع:' : 'Payment:'} {(selectedOrder as any).paymentMethod}
              </div>
              <div className="mb-2 text-sm text-gray-600">
                {isArabic ? 'الشحن:' : 'Shipping:'} {(selectedOrder as any).shippingMethod}
              </div>
              <div className="mb-2 text-sm text-gray-600">
                {isArabic ? 'العنوان:' : 'Address:'} {(selectedOrder as any).address}
              </div>
              <div className="mb-4 text-sm text-gray-600">
                {isArabic ? 'الإجمالي:' : 'Total:'} <b>EGP {selectedOrder.total.toFixed(2)}</b>
              </div>
              <div className="mb-2 text-black font-semibold">
                {isArabic ? 'المنتجات:' : 'Products:'}
              </div>
              <ul className="mb-2 text-black space-y-2">
                {selectedOrder.items.map((item: any) => (
                  <li key={item.id} className="flex justify-between text-sm border-b pb-1">
                    <span>{item.name} x{item.quantity}</span>
                    <span>EGP {(item.price * (item.quantity || 1)).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}