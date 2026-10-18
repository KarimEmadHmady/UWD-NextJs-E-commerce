"use client"

import { useRouter } from 'next/navigation'
import { ArrowLeft, Receipt, UserCheck, MapPin, Truck, CreditCard, CheckCircle, ShoppingCart } from 'lucide-react'

import { Button } from '@/components/common/Button/Button'
import CustomButton from '@/components/common/Button/CustomButton'
import RevealOnScroll from '@/components/common/RevealOnScroll'
import CustomerInfoStep from '@/components/checkout/customer-info-step'
import { useDispatch } from 'react-redux'
import { setShippingMethod, setPaymentMethod } from '@/redux/features/checkout/checkoutSlice'

import { useCheckoutLogic } from '@/components/checkoutpage/useCheckoutLogic'
import CheckoutSteps  from '@/components/checkoutpage/CheckoutSteps'
import LoginStep      from '@/components/checkoutpage/LoginStep'
import AddressStep    from '@/components/checkoutpage/AddressStep'
import PaymentStep    from '@/components/checkoutpage/PaymentStep'
import ReviewStep     from '@/components/checkoutpage/ReviewStep'
import BranchModal    from '@/components/checkoutpage/BranchModal'

export default function CheckoutPage() {
  const dispatch = useDispatch()
  const ctx      = useCheckoutLogic()

  // ── step definitions (kept here so icons stay with the UI layer) ───────────
  const steps = [
    { number: 1, title: ctx.isArabic ? 'تسجيل الدخول'              : 'Login',                  icon: UserCheck,   completed: ctx.isAuthenticated },
    { number: 2, title: ctx.isArabic ? 'معلومات و الشحن'      : 'Customer Info & Shipping',icon: Truck,       completed: ctx.currentStep > 2 && !!ctx.customerInfo && !!ctx.shippingMethod },
    { number: 3, title: ctx.isArabic ? 'الموقع'                     : 'Location',               icon: MapPin,      completed: ctx.currentStep > 3 && !!ctx.location && ctx.isAddressConfirmed },
    { number: 4, title: ctx.isArabic ? 'الدفع'                      : 'Payment',                icon: CreditCard,  completed: ctx.currentStep > 4 && !!ctx.paymentMethod },
    { number: 5, title: ctx.isArabic ? 'مراجعة الطلب'               : 'Review',                 icon: CheckCircle, completed: ctx.currentStep > 4 && !!ctx.paymentMethod },
  ]

  // ── autofill for CustomerInfoStep ──────────────────────────────────────────
  const customerInitialInfo = (() => {
    if (ctx.customerInfo) return ctx.customerInfo
    if (ctx.selectedAddress) {
      const { city, region } = ctx.extractCityRegion(ctx.selectedAddress.address_1 || '')
      return {
        name:   ctx.selectedAddress.name  || ctx.selectedAddress.first_name || '',
        phone:  ctx.selectedAddress.phone || '',
        street: ctx.selectedAddress.street || ctx.selectedAddress.address_1 || '',
        city:   ctx.selectedAddress.city  || city,
        region: ctx.selectedAddress.region || ctx.selectedAddress.state || region,
        notes:  ctx.selectedAddress.notes || '',
      }
    }
    return ctx.defaultCustomerInfo
  })()

  // ── step content ───────────────────────────────────────────────────────────
  const renderStep = () => {
    switch (ctx.currentStep) {
      case 1:
        if (!ctx.user) return <LoginStep locale={ctx.locale} isArabic={ctx.isArabic} />
        ctx.setCurrentStep(2)
        return null

      case 2:
        return (
          <CustomerInfoStep
            onCustomerInfoSet={ctx.handleCustomerInfoSet}
            initialInfo={customerInitialInfo}
            initialShippingMethod={ctx.shippingMethod || undefined}
            continueLabel={ctx.isArabic ? 'متابعة' : 'Continue'}
            onShippingSelected={async (method) => {
              if ((method === 'Pickup in Store' || method === 'Dine in') && method !== ctx.prevShippingMethod) {
                ctx.setSelectedBranch(null)
                ctx.setSelectedBranchId(null)
                ctx.setSelectedRegionId(null)
                ctx.setSelectedBranchTime(null)
                ctx.setShowBranchModal(true)
              }
              ctx.setPrevShippingMethod(method)
              if (method === 'Pickup in Store' || method === 'Dine in') {
                if (ctx.paymentMethod === 'cash') dispatch(setPaymentMethod('Payment in store'))
              } else if (ctx.paymentMethod === 'Payment in store') {
                dispatch(setPaymentMethod('cash'))
              }
            }}
          />
        )

      case 3:
        // Only show location step for delivery orders
        const isPickup = ctx.shippingMethod === 'Pickup in Store' || ctx.shippingMethod === 'Dine in'
        if (isPickup) {
          ctx.setCurrentStep(4)
          return null
        }
        return (
          <AddressStep
            isArabic={ctx.isArabic}
            addressesLoading={ctx.addressesLoading}
            allAddresses={ctx.backendAddresses}
            selectedAddress={ctx.selectedAddress}
            defaultAddressId={ctx.defaultAddress?.id}
            user={ctx.user}
            token={ctx.token}
            location={ctx.location}
            showOutOfCoverageModal={ctx.showOutOfCoverageModal}
            editAddress={ctx.editAddress}
            isAddressConfirmed={ctx.isAddressConfirmed}
            onAddAddress={async () => { if (typeof ctx.refetch === 'function') await ctx.refetch() }}
            onSelectAddress={(addr) => {
              ctx.setLocation({ latitude: addr.lat, longitude: addr.long, address: addr.address_1 })
              ctx.setSelectedAddress(addr)
              ctx.setIsAddressConfirmed(false)
            }}
            onEditAddress={ctx.setEditAddress}
            onCloseEdit={() => ctx.setEditAddress(null)}
            onSaveEdit={ctx.refetch}
            onCloseOutOfCoverage={() => ctx.setShowOutOfCoverageModal(false)}
            onConfirm={ctx.handleConfirmAddress}
          />
        )

      case 4:
        return (
          <PaymentStep
            isArabic={ctx.isArabic}
            shippingMethod={ctx.shippingMethod}
            paymentMethod={ctx.paymentMethod}
            cardDetails={ctx.cardDetails}
            cardError={ctx.cardError}
            onPaymentSelect={ctx.handlePaymentSelect}
            onCardInput={ctx.handleCardInput}
            onCardContinue={ctx.handleCardContinue}
            onContinue={() => ctx.setCurrentStep(5)}
            onBack={() => {
              const isPickup = ctx.shippingMethod === 'Pickup in Store' || ctx.shippingMethod === 'Dine in'
              ctx.setCurrentStep(isPickup ? 2 : 3)
            }}
          />
        )

      case 5:
        return (
          <ReviewStep
            isArabic={ctx.isArabic}
            customerInfo={ctx.customerInfo}
            location={ctx.location}
            shippingMethod={ctx.shippingMethod}
            paymentMethod={ctx.paymentMethod}
            selectedBranch={ctx.selectedBranch}
            selectedBranchTime={ctx.selectedBranchTime}
            reservationDate={ctx.reservationDate}
            cartItems={ctx.cartItems}
            orderSummary={ctx.orderSummary}
            loyaltyDiscount={ctx.loyaltyDiscount}
            isPlacingOrder={ctx.isPlacingOrder}
            formatPrice={ctx.formatPrice}
            formatTime12Hour={ctx.formatTime12Hour}
            onBack={() => ctx.setCurrentStep(4)}
            onPlaceOrder={() => ctx.handlePlaceOrder({})}
          />
        )

      default:
        return null
    }
  }

  // ── empty cart guard ───────────────────────────────────────────────────────
  if (ctx.cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <RevealOnScroll>
          <div className="p-8 rounded-xl text-center max-w-md w-full">
            <ShoppingCart className="mx-auto mb-4 w-16 h-16 text-red-500" />
            <h2 className="text-2xl font-bold mb-2 text-gray-900">
              {ctx.isArabic ? 'سلة التسوق فارغة' : 'Your cart is empty'}
            </h2>
            <p className="text-gray-600 mb-6">
              {ctx.isArabic
                ? 'لا يمكنك المتابعة بدون منتجات في السلة.'
                : "You can't proceed to checkout without any products in your cart."}
            </p>
            <CustomButton
              onClick={() => ctx.router.push('/shop')}
              className="text-white px-6 py-2 rounded-full font-semibold pb-[20px]"
            >
              {ctx.isArabic ? 'تسوق الآن' : 'Go Shopping Now'}
            </CustomButton>
          </div>
        </RevealOnScroll>
      </div>
    )
  }

  // ── main render ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen">

      {/* ── Branch modal ─────────────────────────────────────────────────── */}
      {ctx.showBranchModal && (
        <BranchModal
          isArabic={ctx.isArabic}
          fulfillmentType={ctx.shippingMethod === 'Dine in' ? 'din_in' : 'pickup'}
          selectedRegionId={ctx.selectedRegionId}
          selectedBranchId={ctx.selectedBranchId}
          selectedBranch={ctx.selectedBranch}
          selectedBranchTime={ctx.selectedBranchTime}
          reservationDate={ctx.reservationDate}
          onSelect={(data) => {
            ctx.setSelectedRegionId(data.regionId)
            ctx.setSelectedBranchId(data.branchId)
            ctx.setSelectedBranch(data.branchName)
            ctx.setReservationDate(data.reservationDate)
            ctx.setReservationTime(data.reservationTime)
            ctx.setSelectedBranchTime(data.reservationTime)
            ctx.setShowBranchModal(false)
          }}
          onConfirm={() => {
            if (!ctx.selectedBranchId || !ctx.selectedRegionId || !ctx.selectedBranchTime) {
              return
            }
            ctx.setShowBranchModal(false)
          }}
          onCancel={() => ctx.setShowBranchModal(false)}
        />
      )}

      {/* ── Placing order overlay ─────────────────────────────────────────── */}
      {ctx.isPlacingOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-[9999]">
          <div className="bg-white p-8 rounded-lg shadow-lg flex flex-col items-center">
            <svg className="animate-spin h-8 w-8 text-secondary mb-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <span className="text-red-700 font-semibold">Placing your order...</span>
          </div>
        </div>
      )}

      <RevealOnScroll>
        <div className="max-w-7xl mx-auto px-4 py-8">

          {/* ── Page header ─────────────────────────────────────────────────── */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" onClick={() => ctx.router.back()} className="p-2">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Receipt className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {ctx.isArabic ? 'إتمام الشراء' : 'Checkout'}
                </h1>
                <p className="text-gray-600">
                  {ctx.isArabic ? 'أكمل عملية الشراء' : 'Complete your purchase'}
                </p>
              </div>
            </div>
          </div>

          {/* ── Layout grid ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

            {/* Progress sidebar */}
            <div className="order-2 lg:order-1 lg:col-span-1">
              <CheckoutSteps
                currentStep={ctx.currentStep}
                steps={steps}
                canGoToStep={ctx.canGoToStep}
                onStepClick={ctx.setCurrentStep}
                orderSummary={ctx.orderSummary}
                formatPrice={ctx.formatPrice}
                isArabic={ctx.isArabic}
              />
            </div>

            {/* Step content */}
            <div className="order-1 lg:order-2 lg:col-span-3">
              {renderStep()}
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  )
}