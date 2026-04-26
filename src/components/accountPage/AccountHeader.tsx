"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/common/avatar/avatar"
import { Card, CardContent } from "@/components/common/card/card"
import { Package, CreditCard, Heart } from "lucide-react"

interface AccountHeaderProps {
  editName: string
  editAvatar: string
  email: string
  phone_number?: string
  totalOrders: number
  totalSpent: number
  wishlistCount: number
  isArabic: boolean
  formatPrice: (price: number) => string
}

export default function AccountHeader({
  editName,
  editAvatar,
  email,
  phone_number,
  totalOrders,
  totalSpent,
  wishlistCount,
  isArabic,
  formatPrice,
}: AccountHeaderProps) {
  return (
    <div className="mb-8">
      {/* User Info */}
      <div className="flex items-center gap-6 mb-6">
        <Avatar className="w-20 h-20">
          <AvatarImage src={editAvatar} alt={editName || "User"} />
          <AvatarFallback className="text-xl">
            {(editName || "User").split(" ").map((n: string) => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{editName}</h1>
          <p className="text-gray-600">{email}</p>
          {phone_number && (
            <p className="text-sm text-gray-500">{phone_number}</p>
          )}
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