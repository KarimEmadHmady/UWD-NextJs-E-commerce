"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/common/avatar/avatar"
import { Card, CardContent } from "@/components/common/card/card"
import { Package, CreditCard, Heart } from "lucide-react"
import type { ProfileData } from "@/services/profileService"

interface AccountHeaderProps {
  profile: ProfileData | null
  totalOrders: number
  totalSpent: number
  wishlistCount: number
  isArabic: boolean
  formatPrice: (price: number) => string
}

export default function AccountHeader({
  profile,
  totalOrders,
  totalSpent,
  wishlistCount,
  isArabic,
  formatPrice,
}: AccountHeaderProps) {
  const displayName = profile?.name || profile?.username || 'User'
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0]?.toUpperCase())
    .join('')
    .slice(0, 2)

  return (
    <div className="mb-8">
      {/* User Info */}
      <div className="flex items-center gap-6 mb-6">
        <Avatar className="w-20 h-20">
          <AvatarImage 
            src={profile?.avatar_url || '/placeholder.svg'} 
            alt={displayName}
          />
          <AvatarFallback className="text-xl font-medium text-secondary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{displayName}</h1>
          <p className="text-gray-600">{profile?.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-gray-600">@{profile?.username}</span>
            {profile?.roles && profile.roles.length > 0 && (
              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                {profile.roles[0]}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{totalOrders}</p>
                <p className="text-sm text-gray-600">{isArabic ? 'إجمالي الطلبات' : 'Total Orders'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{formatPrice(totalSpent)}</p>
                <p className="text-sm text-gray-600">{isArabic ? 'إجمالي الإنفاق' : 'Total Spent'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{wishlistCount}</p>
                <p className="text-sm text-gray-600">{isArabic ? 'منتجات المفضلة' : 'Wishlist Items'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}