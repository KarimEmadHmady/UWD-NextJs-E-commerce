"use client"

import { useSelector, useDispatch } from "react-redux"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card/card"
import { Button } from "@/components/common/Button/Button"
import { selectLoyaltyPoints, selectRedeemedRewards } from "@/redux/features/loyalty/loyaltySelectors"
import { clearRedeemed, unredeemReward } from "@/redux/features/loyalty/loyaltySlice"

interface LoyaltyTabProps {
  isArabic: boolean
}

export default function LoyaltyTab({ isArabic }: LoyaltyTabProps) {
  const dispatch = useDispatch()
  const points = useSelector(selectLoyaltyPoints)
  const redeemed = useSelector(selectRedeemedRewards)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isArabic ? 'نقاط الولاء' : 'Your Loyalty'}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Points Summary */}
          <div className="flex items-center justify-between">
            <div className="text-gray-900">
              <div className="text-sm text-gray-600">{isArabic ? 'النقاط الحالية' : 'Current Points'}</div>
              <div className="text-2xl font-bold">
                {points.toLocaleString()} {isArabic ? 'نقطة' : 'pts'}
              </div>
            </div>
            <div className="flex gap-2">
              {redeemed.length > 0 && (
                <Button
                  variant="outline"
                  className="bg-transparent cursor-pointer"
                  onClick={() => dispatch(clearRedeemed())}
                >
                  {isArabic ? 'مسح السجل' : 'Clear History'}
                </Button>
              )}
            </div>
          </div>

          {/* Redeemed Rewards */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">
              {isArabic ? 'المكافآت المستبدلة' : 'Redeemed Rewards'}
            </h4>
            {redeemed.length === 0 ? (
              <div className="text-gray-500">
                {isArabic ? 'لا يوجد مكافآت مستبدلة بعد.' : 'No rewards redeemed yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {redeemed.map((r: any) => (
                  <div key={r.id} className="border rounded-lg p-4 bg-white flex gap-3 items-center">
                    <img
                      src={
                        typeof r.image === 'string' && r.image.startsWith('http')
                          ? r.image
                          : r.image || '/placeholder.svg'
                      }
                      alt={r.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{r.name}</div>
                      <div className="text-xs text-gray-500">
                        {isNaN(Date.parse(r.redeemedAt)) ? '' : new Date(r.redeemedAt).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-600">
                        {isArabic ? 'التكلفة:' : 'Cost:'} {r.pointsCost} {isArabic ? 'نقطة' : 'pts'}
                      </div>
                      {r.orderId && (
                        <div className="text-xs text-gray-600">
                          {isArabic ? 'طلب:' : 'Order:'} #{r.orderId}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}