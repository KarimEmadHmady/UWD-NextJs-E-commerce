/**
 * PaymentStep  (Step 4)
 * ─────────────────────
 * Payment method buttons + optional card-details form.
 */

import { CreditCard, Banknote, Store, CheckCircle, ArrowLeft, AlertCircle, Calendar, Shield } from 'lucide-react'
import { Button } from '@/components/common/Button/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/card/card'
import { Input } from '@/components/common/input/input'
import RevealOnScroll from '@/components/common/RevealOnScroll'

interface CardDetails { number: string; expiry: string; cvv: string }

interface Props {
  isArabic:       boolean
  shippingMethod: string | null
  paymentMethod:  string | null
  cardDetails:    CardDetails
  cardError:      string
  onPaymentSelect: (method: 'card' | 'cash' | 'Payment in store') => void
  onCardInput:    (e: React.ChangeEvent<HTMLInputElement>) => void
  onCardContinue: () => void
  onContinue:     () => void
  onBack:         () => void
}

export default function PaymentStep({
  isArabic, shippingMethod, paymentMethod,
  cardDetails, cardError,
  onPaymentSelect, onCardInput, onCardContinue,
  onContinue, onBack,
}: Props) {
  const isPickup = shippingMethod === 'Pickup in Store' || shippingMethod === 'Dine in'

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <RevealOnScroll alwaysAnimate>
        <div className="text-center mb-8">
          <CreditCard className="w-16 h-16 text-secondary mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {isArabic ? 'معلومات الدفع' : 'Payment Information'}
          </h2>
          <p className="text-gray-600">
            {isArabic ? 'أدخل بيانات الدفع لإكمال الطلب' : 'Enter your payment details to complete the order'}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-secondary" />
              {isArabic ? 'تفاصيل الدفع' : 'Payment Details'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-900">
            {/* Method buttons */}
            <div className="flex flex-col gap-4">
              <Button
                onClick={() => onPaymentSelect('card')}
                className={`w-full flex items-center gap-2 ${paymentMethod === 'card' ? 'bg-secondary text-white' : 'bg-white text-secondary border border-secondary'}`}
              >
                <CreditCard className="w-4 h-4" />
                {isArabic ? 'الدفع بالبطاقة' : 'Pay by Card'}
              </Button>

              {!isPickup && (
                <Button
                  onClick={() => onPaymentSelect('cash')}
                  className={`w-full flex items-center gap-2 ${paymentMethod === 'cash' ? 'bg-secondary text-white' : 'bg-white text-secondary border border-secondary'}`}
                >
                  <Banknote className="w-4 h-4" />
                  {isArabic ? 'الدفع عند الاستلام' : 'Cash on Delivery'}
                </Button>
              )}

              {isPickup && (
                <Button
                  onClick={() => onPaymentSelect('Payment in store')}
                  className={`w-full flex items-center gap-2 ${paymentMethod === 'Payment in store' ? 'bg-secondary text-white' : 'bg-white text-secondary border border-secondary'}`}
                >
                  <Store className="w-4 h-4" />
                  {isArabic ? 'الدفع في المتجر' : 'Payment in store'}
                </Button>
              )}
            </div>

            {/* Card form */}
            {paymentMethod === 'card' && (
              <div className="mt-6 space-y-4">
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="number"
                    placeholder={isArabic ? 'رقم البطاقة (16 رقم)' : 'Card Number (16 digits)'}
                    value={cardDetails.number}
                    onChange={onCardInput}
                    maxLength={16}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input id="expiry" placeholder="MM/YY" value={cardDetails.expiry} onChange={onCardInput} maxLength={5} className="pl-10" />
                  </div>
                  <div className="relative flex-1">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input id="cvv" placeholder="CVV" value={cardDetails.cvv} onChange={onCardInput} maxLength={3} className="pl-10" />
                  </div>
                </div>
                {cardError && (
                  <div className="text-red-500 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />{cardError}
                  </div>
                )}
                <Button
                  onClick={onCardContinue}
                  className="w-full bg-secondary hover:bg-primary text-white mt-2 flex items-center gap-2"
                  disabled={!paymentMethod}
                >
                  <CheckCircle className="w-4 h-4" />
                  {isArabic ? 'متابعة للمراجعة' : 'Continue to Review'}
                </Button>
              </div>
            )}

            {paymentMethod !== 'card' && (
              <Button
                onClick={onContinue}
                className="w-full bg-secondary hover:bg-primary text-white mt-[100px] flex items-center gap-2"
                disabled={!paymentMethod}
              >
                <CheckCircle className="w-4 h-4" />
                {isArabic ? 'متابعة للمراجعة' : 'Continue to Review'}
              </Button>
            )}

            <Button variant="outline" onClick={onBack} className="w-full mt-2 flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              {isArabic ? 'رجوع' : 'Back'}
            </Button>
          </CardContent>
        </Card>
      </RevealOnScroll>
    </div>
  )
}