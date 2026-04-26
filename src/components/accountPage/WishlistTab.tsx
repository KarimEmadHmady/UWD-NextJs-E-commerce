"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card/card"
import { Button } from "@/components/common/Button/Button"
import type { CartProduct, WishlistItem } from "@/types"

interface WishlistTabProps {
  wishlistItems: WishlistItem[]
  isArabic: boolean
  formatPrice: (price: number) => string
  addCartItem: (product: CartProduct, qty: number) => void
  removeWishlistItem: (id: number) => void
  toggleCart: () => void
}

export default function WishlistTab({
  wishlistItems,
  isArabic,
  formatPrice,
  addCartItem,
  removeWishlistItem,
  toggleCart,
}: WishlistTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{isArabic ? 'المفضلة' : 'My Wishlist'}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.length === 0 ? (
            <div className="text-gray-500 text-center col-span-3">
              {isArabic ? 'قائمة المفضلة فارغة.' : 'Your wishlist is empty.'}
            </div>
          ) : (
            wishlistItems.map((item: any) => {
              const product: CartProduct = {
                id: Number(item.id),
                name: item.name,
                description: '',
                price: item.price,
                images: item.images || [],
                category: '',
                rating: 0,
                stock: 1,
                brand: '',
                tags: [],
              }
              return (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                  <img
                    src={item.image || '/placeholder.svg'}
                    alt={item.name}
                    className="w-40 h-40 mx-auto object-cover bg-gray-50 rounded-xl border mb-4"
                  />
                  <h3 className="font-semibold text-gray-900 mb-2">{item.name}</h3>
                  <p className="text-lg font-bold text-gray-900 mb-3">{formatPrice(item.price)}</p>
                  <div className="space-y-2">
                    <Button
                      className="w-full bg-secondary hover:bg-primary cursor-pointer"
                      onClick={() => {
                        addCartItem(product, 1)
                        removeWishlistItem(Number(item.id))
                        toggleCart()
                      }}
                    >
                      {isArabic ? 'أضف إلى السلة' : 'Add to Cart'}
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full bg-transparent cursor-pointer"
                      onClick={() => removeWishlistItem(Number(item.id))}
                    >
                      {isArabic ? 'إزالة' : 'Remove'}
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}