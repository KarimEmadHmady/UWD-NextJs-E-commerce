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
            {(!orders || orders.length === 0) ? (
              <p className="text-gray-500 text-xs py-6 text-center">
                {isArabic ? 'لا توجد طلبات سابقة بعد' : 'No recent orders yet'}
              </p>
            ) : (
              <div className="space-y-4">
                {orders.slice(0, 3).map((order: any) => {
                  const itemsCount = order.items_count !== undefined ? order.items_count : (order.items || []).length;
                  const totalNum = typeof order.total === 'number' ? order.total : (parseFloat(order.total) || 0);
                  const dateStr = order.created_at || order.createdAt || order.date_created || '';
                  return (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-secondary/30 transition-colors"
                    >
                      <div>
                        <p className="font-bold text-gray-900 text-sm">
                          {isArabic ? `طلب #${order.id}` : `Order #${order.id}`}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {(() => {
                            if (!dateStr) return 'N/A';
                            try {
                              const formatted = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T');
                              const d = new Date(formatted);
                              return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString(isArabic ? 'ar-EG' : 'en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              });
                            } catch {
                              return dateStr;
                            }
                          })()}
                        </p>
                        <p className="text-xs text-gray-600 mt-0.5">
                          {isArabic ? `${itemsCount} ${itemsCount === 1 ? 'منتج' : 'منتجات'}` : `${itemsCount} items`}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={`${getStatusColor(order.status)} text-[10px]`}>{order.status}</Badge>
                        <p className="font-bold text-gray-900 mt-1 text-sm">EGP {totalNum.toFixed(2)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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