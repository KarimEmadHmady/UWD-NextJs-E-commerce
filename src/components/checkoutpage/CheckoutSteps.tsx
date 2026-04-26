/**
 * CheckoutSteps
 * ─────────────
 * Left-side progress indicator + mini order-summary card.
 */

import { UserCheck, MapPin, Truck, CreditCard, CheckCircle, Package, Receipt, Calculator, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/card/card'

interface Step {
  number: number
  title:  string
  icon:   React.ElementType
  completed: boolean
}

interface Props {
  currentStep:  number
  steps:        Step[]
  canGoToStep:  (n: number) => boolean
  onStepClick:  (n: number) => void
  orderSummary: { subtotal: number; shipping: number; tax: number; total: number }
  formatPrice:  (n: number) => string
  isArabic:     boolean
}

export default function CheckoutSteps({
  currentStep, steps, canGoToStep, onStepClick,
  orderSummary, formatPrice, isArabic,
}: Props) {
  return (
    <Card className="lg:sticky lg:top-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-secondary" />
          {isArabic ? 'تقدم عملية الشراء' : 'Checkout Progress'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Step list */}
        <div className="space-y-4">
          {steps.map((step) => {
            const isActive    = currentStep === step.number
            const isCompleted = step.completed
            const isAllowed   = canGoToStep(step.number)

            return (
              <div
                key={step.number}
                onClick={() => isAllowed && onStepClick(step.number)}
                title={isAllowed ? `Go to ${step.title}` : 'Complete previous steps first'}
                className={`
                  flex items-center gap-3 p-3 rounded-lg transition-colors
                  ${isActive    ? 'bg-red-50 border border-red-200'   : ''}
                  ${!isActive && isCompleted ? 'bg-green-50 border border-green-200' : ''}
                  ${!isActive && !isCompleted ? 'bg-gray-50'           : ''}
                  ${isAllowed ? 'cursor-pointer hover:shadow-md' : 'cursor-not-allowed opacity-60'}
                `}
              >
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${isActive    ? 'bg-secondary text-white' : ''}
                  ${!isActive && isCompleted ? 'bg-green-600 text-white' : ''}
                  ${!isActive && !isCompleted ? 'bg-gray-300 text-gray-600' : ''}
                `}>
                  {isCompleted ? '✓' : step.number}
                </div>
                <div className="flex items-center gap-2 flex-1">
                  <step.icon className="w-4 h-4 text-gray-500" />
                  <p className={`font-medium ${isActive ? 'text-red-900' : isCompleted ? 'text-green-900' : 'text-gray-600'}`}>
                    {step.title}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Mini order summary */}
        <div className="mt-6 pt-6 border-t border-gray-200 text-gray-900">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-secondary" />
            {isArabic ? 'إجمالي الطلب' : 'Order Total'}
          </h3>
          <div className="space-y-2 text-sm">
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
                {isArabic ? 'الشحن' : 'Shipping'}
              </span>
              <span>{formatPrice(orderSummary.shipping)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-gray-500" />
                {isArabic ? 'الضريبة' : 'Tax'}
              </span>
              <span>{formatPrice(orderSummary.tax)}</span>
            </div>
            <hr />
            <div className="flex justify-between font-semibold items-center">
              <span className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-secondary" />
                {isArabic ? 'الإجمالي الكلي' : 'Total'}
              </span>
              <span>{formatPrice(orderSummary.total)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}