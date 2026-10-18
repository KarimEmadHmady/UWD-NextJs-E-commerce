


"use client"

import { useState, useEffect } from "react"
import { Home, ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/common/tabs/tabs"
import { useSelector, useDispatch } from "react-redux"
import { Package, Heart, MapPin, Settings } from "lucide-react"

import { useGlobalLoading } from "@/hooks/useGlobalLoading"
import { useAddress } from "@/hooks/useAddress"
import { selectUser } from "@/redux/features/auth/authSelectors"
import { useWishlist } from "@/hooks/useWishlist"
import RevealOnScroll from "@/components/common/RevealOnScroll"
import { useCart } from "@/hooks/useCart"
import useOrders from "@/hooks/useOrders"
import { useNotifications } from "@/hooks/useNotifications"
import { useUserAddresses } from "@/hooks/useUserAddresses"
import { useAuth } from "@/hooks/useAuth"
import OutOfCoverageModal from "@/components/common/ui/OutOfCoverageModal"
import { setActiveUser } from "@/redux/features/loyalty/loyaltySlice"

// Sub-components
import AccountHeader from "@/components/accountPage/AccountHeader"
import OverviewTab from "@/components/accountPage/OverviewTab"
import OrdersTab from "@/components/accountPage/OrdersTab"
import WishlistTab from "@/components/accountPage/WishlistTab"
import AddressesTab from "@/components/accountPage/AddressesTab"
import LoyaltyTab from "@/components/accountPage/LoyaltyTab"
import SettingsTab from "@/components/accountPage/SettingsTab"
import { useProfile } from "@/hooks/useProfile"

import type { CartProduct, Order } from "@/types"

const formatPrice = (price: number) =>
  `EGP ${price.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "delivered": return "bg-green-100 text-green-800"
    case "shipped": return "bg-red-100 text-red-800"
    case "processing": return "bg-yellow-100 text-yellow-800"
    default: return "bg-gray-100 text-gray-800"
  }
}

/**
 * AccountPage - Orchestrator component. All UI is delegated to sub-components.
 * Holds shared state and passes data/handlers as props.
 */
export default function AccountPage() {
  const router = useRouter()
  const locale = useLocale()
  const isArabic = locale === "ar"
  const dispatch = useDispatch()

  const [activeTab, setActiveTab] = useState("overview")
  const [showOutOfCoverageModal, setShowOutOfCoverageModal] = useState(false)

  const userRedux = useSelector(selectUser)
  const user = userRedux || { name: "Guest User", username: "Guest User", email: "guest@example.com", phone_number: "" }

  useEffect(() => {
    const uid = (userRedux && (userRedux.id || (userRedux as any).user_id || userRedux.email)) || "guest"
    dispatch(setActiveUser(String(uid)))
  }, [dispatch, userRedux])

  const [token, setToken] = useState<string>(() => {
    return typeof window !== "undefined" ? localStorage.getItem("token") || "" : ""
  })

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("token") || ""
      if (stored && stored !== token) {
        setToken(stored)
      }
    }
  }, [token])

  const { orders, loading: ordersLoading, pagination: ordersPagination } = useOrders(token)
  const { items: wishlistItems, removeItem: removeWishlistItem } = useWishlist()
  const { addItem: addCartItem, toggle: toggleCart, addCustomItem } = useCart()
  const { notify } = useNotifications()
  const { checkLocation, locationCheckLoading, logout } = useAuth()

  const { addresses: backendAddresses, loading: addressesLoading, refetch } = useUserAddresses(token)
  const allAddresses = backendAddresses || []
  const { profile } = useProfile(token)

  const totalOrders = orders.length
  const totalSpent = orders.reduce((sum: number, o: any) => sum + (o.total || 0), 0)
  const wishlistCount = wishlistItems.length

  const editName = user.name || user.username || ""
  const userAvatar = "/placeholder.svg?height=100&width=100"

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const handleCancelOrder = async (orderId: string) => {
    try {
      notify("success", isArabic ? "Order cancelled successfully" : "Order cancelled successfully")
    } catch {
      notify("error", isArabic ? "Failed to cancel order" : "Failed to cancel order")
    }
  }

  const handleReorder = (order: Order) => {
    try {
      order.items.forEach((item: any) => {
        addCartItem({
          id: item.id, name: item.name, description: item.description || "",
          price: item.price, images: item.images || [item.image || "/placeholder.svg"],
          category: item.category || "", rating: item.rating || 0,
          stock: item.stock || 0, brand: item.brand || "", tags: item.tags || [],
        }, item.quantity || 1)
      })
      notify("success", isArabic ? "Items added to cart" : "Items added to cart")
      router.push(`/${locale}/cart`)
    } catch {
      notify("error", isArabic ? "Failed to reorder" : "Failed to reorder")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <RevealOnScroll alwaysAnimate>
        {/* Breadcrumbs */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <nav className="flex items-center space-x-2 text-sm">
              <Home className="w-4 h-4 text-gray-400" />
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{isArabic ? "الملف الشخصي" : "Profile"}</span>
            </nav>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <AccountHeader
            profile={profile}
            totalOrders={totalOrders}
            totalSpent={totalSpent}
            wishlistCount={wishlistCount}
            isArabic={isArabic}
            formatPrice={formatPrice}
          />

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="flex w-full gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent px-0 mb-2 lg:grid lg:grid-cols-6 lg:gap-0 lg:overflow-visible lg:px-0 lg:mb-0 text-gray-900 cursor-pointer">
              <TabsTrigger value="overview" className="data-[state=active]:text-black min-w-max text-[10px] md:text-base flex items-center gap-2">
                <svg className="w-4 h-4 hidden lg:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                {isArabic ? "نظرة عامة" : "Overview"}
              </TabsTrigger>
              <TabsTrigger value="orders" className="data-[state=active]:text-black min-w-max text-[10px] md:text-base flex items-center gap-2">
                <Package className="w-4 h-4 hidden lg:block" />
                {isArabic ? "الطلبات" : "Orders"}
              </TabsTrigger>
              <TabsTrigger value="wishlist" className="data-[state=active]:text-black min-w-max text-[10px] md:text-base flex items-center gap-2">
                <Heart className="w-4 h-4 hidden lg:block" />
                {isArabic ? "المفضلة" : "Wishlist"}
              </TabsTrigger>
              <TabsTrigger value="addresses" className="data-[state=active]:text-black min-w-max text-[10px] md:text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 hidden lg:block" />
                {isArabic ? "العناوين" : "Addresses"}
              </TabsTrigger>
              <TabsTrigger value="loyalty" className="data-[state=active]:text-black min-w-max text-[10px] md:text-base flex items-center gap-2">
                <svg className="w-4 h-4 hidden lg:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {isArabic ? "نقاط الولاء" : "Loyalty"}
              </TabsTrigger>
              <TabsTrigger value="settings" className="data-[state=active]:text-black min-w-max text-[10px] md:text-base flex items-center gap-2">
                <Settings className="w-4 h-4 hidden lg:block" />
                {isArabic ? "الإعدادات" : "Settings"}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              <OverviewTab
                orders={orders}
                totalSpent={totalSpent}
                isArabic={isArabic}
                setActiveTab={setActiveTab}
                getStatusColor={getStatusColor}
                formatPrice={formatPrice}
                addCustomItem={addCustomItem}
              />
            </TabsContent>

            <TabsContent value="orders" className="mt-6">
              <OrdersTab
                orders={orders}
                pagination={ordersPagination}
                loading={ordersLoading}
                isArabic={isArabic}
                getStatusColor={getStatusColor}
                handleCancelOrder={handleCancelOrder}
              />
            </TabsContent>

            <TabsContent value="wishlist" className="mt-6">
              <WishlistTab
                wishlistItems={wishlistItems}
                isArabic={isArabic}
                formatPrice={formatPrice}
                addCartItem={addCartItem}
                removeWishlistItem={removeWishlistItem}
                toggleCart={toggleCart}
              />
            </TabsContent>

            <TabsContent value="addresses" className="mt-6">
              <AddressesTab
                allAddresses={allAddresses}
                addressesLoading={addressesLoading}
                isArabic={isArabic}
                token={token}
                checkLocation={checkLocation}
                locationCheckLoading={locationCheckLoading}
                notify={notify as (type: string, msg: string) => void}
                refetch={refetch}
                showOutOfCoverageModal={showOutOfCoverageModal}
                setShowOutOfCoverageModal={setShowOutOfCoverageModal}
              />
            </TabsContent>

            <TabsContent value="loyalty" className="mt-6">
              <LoyaltyTab isArabic={isArabic} />
            </TabsContent>

            <TabsContent value="settings" className="mt-6">
              <SettingsTab
                isArabic={isArabic}
                editName={editName}
                editAvatar={userAvatar}
                handleLogout={handleLogout}
                token={token}
                onProfileUpdate={(updatedProfile) => {
                  // Update the user data in Redux if needed
                }}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Out of Coverage Modal */}
        {showOutOfCoverageModal && (
          <OutOfCoverageModal onClose={() => setShowOutOfCoverageModal(false)} />
        )}
      </RevealOnScroll>
    </div>
  )
}