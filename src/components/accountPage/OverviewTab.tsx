"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card/card"
import { Button } from "@/components/common/Button/Button"
import { Badge } from "@/components/common/Badge/Badge"
import { Heart, MapPin, Settings } from "lucide-react"
import LoyaltyPanel, { LoyaltyReward } from "@/components/loyalty/LoyaltyPanel"
import { availableRewards as defaultRewards } from "@/components/loyalty/rewardsData"
import type { Order } from "@/types"

interface OverviewTabProps {
  orders: Order[]
  totalSpent: number
  isArabic: boolean
  setActiveTab: (tab: string) => void
  getStatusColor: (status: string) => string
  formatPrice: (price: number) => string
  addCustomItem: (item: any, qty: number) => void
}

export default function OverviewTab({
  orders,
  totalSpent,
  isArabic,
  setActiveTab,
  getStatusColor,
  formatPrice,
  addCustomItem,
}: OverviewTabProps) {
  return (
    <div>
      {/* Loyalty Panel */}
      <div className="mb-6">
        <Card>
          <CardHeader>
            <CardTitle>{isArabic ? 'نقاط الولاء' : 'Loyalty'}</CardTitle>
          </CardHeader>
          <CardContent>
            <LoyaltyPanel
              subtotal={totalSpent}
              availableRewards={defaultRewards}
              onRewardRedeemed={(reward: LoyaltyReward) => {
                if (reward.type === 'product' && reward.productId) {
                  addCustomItem({
                    id: reward.productId,
                    name: reward.productName || reward.name,
                    description: '',
                    price: reward.productPrice ?? 0,
                    images: reward.image ? [reward.image] : [],
                    category: 'Reward',
                    rating: 0,
                    stock: 1,
                    brand: '',
                    tags: ['reward'],
                  }, 1)
                }
              }}
              allowCancel={false}
              showRedeemButtons={false}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>{isArabic ? 'الطلبات الأخيرة' : 'Recent Orders'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orders.slice(0, 3).map((order: any) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                >
                  <div>
                    <p className="font-semibold text-gray-900">{order.id}</p>
                    <p className="text-sm text-gray-600">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {isArabic ? `${order.items.length} منتج` : `${order.items.length} items`}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                    <p className="font-semibold text-gray-900 mt-1">EGP {order.total.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4 bg-transparent cursor-pointer"
              onClick={() => {
                setActiveTab('orders')
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
              }}
            >
              {isArabic ? 'عرض كل الطلبات' : 'View All Orders'}
            </Button>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>{isArabic ? 'إجراءات سريعة' : 'Quick Actions'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent cursor-pointer"
                onClick={() => setActiveTab('wishlist')}
              >
                <Heart className="w-4 h-4 mr-3" />
                {isArabic ? 'عرض المفضلة' : 'View Wishlist'}
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent cursor-pointer"
                onClick={() => setActiveTab('addresses')}
              >
                <MapPin className="w-4 h-4 mr-3" />
                {isArabic ? 'إدارة العناوين' : 'Manage Addresses'}
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent cursor-pointer"
                onClick={() => setActiveTab('settings')}
              >
                <Settings className="w-4 h-4 mr-3" />
                {isArabic ? 'إعدادات الحساب' : 'Account Settings'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}