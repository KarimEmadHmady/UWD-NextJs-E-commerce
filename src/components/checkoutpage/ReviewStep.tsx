/**
 * ReviewStep  (Step 5)
 * ────────────────────
 * Full order summary with customer info, shipping/payment details,
 * product list, pricing breakdown, and a "Place Order" button.
 */

import {
  CheckCircle, User, Phone, Building, MapPin,
  Truck, CreditCard, Store, Clock, Package, Receipt,
  Calculator, Gift,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/card/card'
import CustomButton from '@/components/common/Button/CustomButton'
import RevealOnScroll from '@/components/common/RevealOnScroll'

interface OrderSummary { subtotal: number; shipping: number; tax: number; total: number }

interface Props {
  isArabic:            boolean
  customerInfo:        any
  location:            any
  shippingMethod:      string | null
  paymentMethod:       string | null
  selectedBranch:      string | null
  selectedBranchTime:  string | null
  reservationDate?:    string | null
  cartItems:           any[]
  orderSummary:        OrderSummary
  loyaltyDiscount:     number
  isPlacingOrder?:     boolean
  formatPrice:         (n: number) => string
  formatTime12Hour:    (s: string) => string
  onBack:              () => void
  onPlaceOrder:        () => void
}

export default function ReviewStep({
  isArabic, customerInfo, location,
  shippingMethod, paymentMethod,
  selectedBranch, selectedBranchTime, reservationDate,
  cartItems, orderSummary, loyaltyDiscount, isPlacingOrder,
  formatPrice, formatTime12Hour,
  onBack, onPlaceOrder,
}: Props) {
  const isPickup = shippingMethod === 'Pickup in Store' || shippingMethod === 'Dine in'

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <RevealOnScroll alwaysAnimate>
        <div className="text-center mb-8">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {isArabic ? 'مراجعة الطلب' : 'Review Your Order'}
          </h2>
          <p className="text-gray-600">
            {isArabic
              ? 'يرجى مراجعة تفاصيل طلبك قبل إتمام الشراء'
              : 'Please review your order details before placing the order'}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isArabic ? 'ملخص الطلب' : 'Order Summary'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-900">

            {/* ── Customer info ─────────────────────────────────────── */}
            <div className="mb-4 space-y-2">
              <h4 className="font-semibold mb-1 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                {isArabic ? 'معلومات العميل' : 'Customer Info'}
              </h4>
              {customerInfo && (
                <ul className="text-sm text-gray-700 space-y-1">
                  <li className="flex items-center gap-2">
                    <User className="w-3 h-3 text-gray-500" />
                    <b>{isArabic ? 'الاسم:' : 'Name:'}</b> {customerInfo.name}
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="w-3 h-3 text-gray-500" />
                    <b>{isArabic ? 'الهاتف:' : 'Phone:'}</b> {customerInfo.phone}
                  </li>
                  <li className="flex items-center gap-2">
                    <Building className="w-3 h-3 text-gray-500" />
                    <b>{isArabic ? 'المدينة:' : 'City:'}</b> {customerInfo.city}
                  </li>
                </ul>
              )}
              {location && (
                <ul className="text-sm text-gray-700 mt-2">
                  <li className="flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-gray-500" />
                    <b>{isArabic ? 'العنوان:' : 'Address:'}</b> {location.address}
                  </li>
                </ul>
              )}

              {/* ── Shipping / payment / branch ─────────────────────── */}
              <ul className="text-sm text-gray-700 space-y-1 mt-2">
                <li className="flex items-center gap-2">
                  <Truck className="w-3 h-3 text-gray-500" />
                  <b>{isArabic ? 'طريقة الشحن:' : 'Shipping Method:'}</b> {shippingMethod}
                </li>
                <li className="flex items-center gap-2">
                  <CreditCard className="w-3 h-3 text-gray-500" />
                  <b>{isArabic ? 'طريقة الدفع:' : 'Payment Method:'}</b> {paymentMethod}
                </li>
                {isPickup && selectedBranch && (
                  <li className="flex items-center gap-2">
                    <Store className="w-3 h-3 text-gray-500" />
                    <b>{isArabic ? 'الفرع:' : 'Branch:'}</b> {selectedBranch}
                  </li>
                )}
                {isPickup && reservationDate && (
                  <li className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-gray-500" />
                    <b>{isArabic ? 'تاريخ الحجز:' : 'Date:'}</b> {reservationDate}
                  </li>
                )}
                {isPickup && selectedBranchTime && (
                  <li className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-gray-500" />
                    <b>{isArabic ? 'الوقت المفضل:' : 'Preferred Time:'}</b> {formatTime12Hour(selectedBranchTime)}
                  </li>
                )}
              </ul>
            </div>

            {/* ── Price breakdown ───────────────────────────────────── */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-500" />
                  {isArabic ? 'الإجمالي الفرعي' : 'Subtotal'}
                </span>
                <span>{formatPrice(orderSummary.subtotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-gray-500" />
                  {isArabic ? `الشحن (${shippingMethod})` : `Shipping (${shippingMethod})`}
                </span>
                <span>{formatPrice(orderSummary.shipping)}</span>
              </div>
              {loyaltyDiscount > 0 && (
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-green-500" />
                    {isArabic ? 'خصم (نقاط الولاء)' : 'Discount (Loyalty)'}
                  </span>
                  <span>-{formatPrice(loyaltyDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-gray-500" />
                  {isArabic ? 'الضريبة' : 'Tax'}
                </span>
                <span>{formatPrice(orderSummary.tax)}</span>
              </div>
              <hr />
              <div className="flex justify-between text-lg font-semibold items-center">
                <span className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-secondary" />
                  {isArabic ? 'الإجمالي الكلي' : 'Total'}
                </span>
                <span>{formatPrice(orderSummary.total)}</span>
              </div>
            </div>

            {/* ── Product list ──────────────────────────────────────── */}
            <div className="mt-4">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Package className="w-4 h-4 text-green-600" />
                {isArabic ? 'المنتجات' : 'Products'}
              </h4>
              <ul className="space-y-2">
                {cartItems.map((item) => (
                  <li key={item.id} className="flex justify-between text-sm items-center">
                    <span className="flex items-center gap-2">
                      <Package className="w-3 h-3 text-gray-500" />
                      {item.name} x{item.quantity || 1}
                    </span>
                    <span>{formatPrice(item.price * (item.quantity || 1))}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Actions ───────────────────────────────────────────── */}
            <div className="flex justify-between mt-4 gap-4 pb-[20px]">
              <CustomButton onClick={onBack} disabled={isPlacingOrder} className="px-8">
                {isArabic ? 'رجوع' : 'Back'}
              </CustomButton>
              <CustomButton onClick={onPlaceOrder} disabled={isPlacingOrder} className="text-white px-8">
                {isPlacingOrder 
                  ? (isArabic ? 'جاري إتمام الطلب...' : 'Placing Order...') 
                  : (isArabic ? 'إتمام الطلب' : 'Place Order')}
              </CustomButton>
            </div>
          </CardContent>
        </Card>
      </RevealOnScroll>
    </div>
  )
}