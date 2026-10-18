/**
 * useCheckoutLogic
 * ─────────────────
 * Checkout flow:
 * 1. Login
 * 2. Shipping & Customer Info (delivery vs pickup/dine-in)
 * 3. Location (only for delivery)
 * 4. Payment
 * 5. Review
 */

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useDispatch, useSelector as useReduxSelector } from 'react-redux'

import { setShippingMethod, setPaymentMethod, setReview } from '@/redux/features/checkout/checkoutSlice'
import { clearCart, setServerCartData } from '@/redux/features/cart/cartSlice'
import {
  addPoints,
  attachOrderIdToCurrentRedeemed,
  setActiveUser,
} from '@/redux/features/loyalty/loyaltySlice'
import { selectSessionRedeemedRewards, selectLoyaltyPoints } from '@/redux/features/loyalty/loyaltySelectors'
import { selectUser as selectAuthUser } from '@/redux/features/auth/authSelectors'

import { useCheckout } from '@/hooks/useCheckout'
import { useCart } from '@/hooks/useCart'
import  useOrders  from '@/hooks/useOrders'
import { useAuth } from '@/hooks/useAuth'
import { useAddress } from '@/hooks/useAddress'
import { useNotifications } from '@/hooks/useNotifications'
import { useUserAddresses } from '@/hooks/useUserAddresses'
import { processCheckout } from '@/services/checkoutService'
import { getCartItemsApi, syncItemsToCartApi, clearCartApi } from '@/services/cartService'
import type { CheckoutPayload } from '@/types/checkout'

import type { LocationData } from '@/types'

// ─── constants ────────────────────────────────────────────────────────────────

const LOYALTY_TIERS = [
  { name: 'Bronze',   minPoints: 0,    multiplier: 0.5 },
  { name: 'Silver',   minPoints: 500,  multiplier: 0.5 },
  { name: 'Gold',     minPoints: 1500, multiplier: 1.0 },
  { name: 'Platinum', minPoints: 3000, multiplier: 1.5 },
  { name: 'Diamond',  minPoints: 5000, multiplier: 2.0 },
]

/** Map shipping method labels → cost in EGP */
const SHIPPING_COSTS: Record<string, number> = {
  Express:             100,
  express:             100,
  'Express Shipping':  100,
  Standard:            50,
  standard:            50,
  'Standard Shipping': 50,
  overnight:           150,
  'Overnight Shipping':150,
  'Pickup in Store':   0,
  'Payment in store':  0,
  Pickup:              0,
  'Dine in':           0,
}

// ─── hook ─────────────────────────────────────────────────────────────────────

export function useCheckoutLogic() {
  const router   = useRouter()
  const pathname = usePathname()
  const locale   = pathname.split('/')[1] || 'en'
  const isArabic = locale === 'ar'

  const dispatch = useDispatch()

  // ── store slices ────────────────────────────────────────────────────────────
  const { address, shippingMethod, paymentMethod, review } = useCheckout()
  const { items: cartItems, clear: clearCartHandler } = useCart()
  const redeemedRewards = useReduxSelector(selectSessionRedeemedRewards)
  const currentPoints   = useReduxSelector(selectLoyaltyPoints)
  const authUser        = useReduxSelector(selectAuthUser)

  // ── auth / user ─────────────────────────────────────────────────────────────
  const {
    isAuthenticated, user,
    checkLocation, locationCheckError, clearLocationError,
    locationCheckLoading, userLatLong,
  } = useAuth()

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') || '' : ''

  // ── addresses ───────────────────────────────────────────────────────────────
  const { addresses, defaultAddress, add: addAddress } = useAddress()
  const { addresses: backendAddresses, loading: addressesLoading, refetch } = useUserAddresses(token)

  // ── orders ──────────────────────────────────────────────────────────────────
  const { orders, createOrder } = useOrders()

  // ── notifications ───────────────────────────────────────────────────────────
  const { notify } = useNotifications()

  // ── local state ─────────────────────────────────────────────────────────────
  const [currentStep, setCurrentStep]             = useState(1)
  const [location, setLocation]                   = useState<any>(null)
  const [customerInfo, setCustomerInfo]           = useState<any>(null)
  const [selectedAddress, setSelectedAddress]     = useState<any>(null)
  const [isAddressConfirmed, setIsAddressConfirmed] = useState(false)
  const [isPlacingOrder, setIsPlacingOrder]       = useState(false)
  const [editAddress, setEditAddress]             = useState<any>(null)
  const [showOutOfCoverageModal, setShowOutOfCoverageModal] = useState(false)
  const [branchInfo, setBranchInfo]               = useState<{ name?: string; id?: string } | null>(null)
  const [showBranchModal, setShowBranchModal]     = useState(false)
  const [selectedBranch, setSelectedBranch]       = useState<string | null>(null)
  const [selectedBranchId, setSelectedBranchId]   = useState<number | null>(null)
  const [selectedRegionId, setSelectedRegionId]   = useState<number | null>(null)
  const [reservationDate, setReservationDate]     = useState<string>(() => new Date().toISOString().split('T')[0])
  const [reservationTime, setReservationTime]     = useState<string>('19:00')
  const [selectedBranchTime, setSelectedBranchTime] = useState<string | null>(null)
  const [prevShippingMethod, setPrevShippingMethod] = useState<string | null>(null)
  const [cardDetails, setCardDetails]             = useState({ number: '', expiry: '', cvv: '' })
  const [cardError, setCardError]                 = useState('')

  const notificationShownRef = useRef(false)
  const timeInputRef         = useRef<HTMLInputElement>(null)
  const isPlacingOrderRef    = useRef(false)

  // ── set active loyalty user ─────────────────────────────────────────────────
  useEffect(() => {
    const uid = (authUser && (authUser.id || (authUser as any).user_id || authUser.email)) || 'guest'
    dispatch(setActiveUser(String(uid)))
  }, [dispatch, authUser])

  // ── handle location-check errors ────────────────────────────────────────────
  useEffect(() => {
    if (!locationCheckError) return
    if (
      locationCheckError.toLowerCase().includes('outside our service area') ||
      locationCheckError.toLowerCase().includes('out of coverage')
    ) {
      setShowOutOfCoverageModal(true)
      clearLocationError()
      return
    }
    notify('error', locationCheckError)
    clearLocationError()
  }, [locationCheckError, notify, clearLocationError])

  // ── auto-fill from defaultAddress ───────────────────────────────────────────
  useEffect(() => {
    if (!customerInfo && defaultAddress) {
      setCustomerInfo({
        name:    defaultAddress.name,
        phone:   defaultAddress.phone,
        street:  defaultAddress.street,
        city:    defaultAddress.city,
        region:  defaultAddress.region,
        notes:   defaultAddress.notes || '',
        country: defaultAddress.country || '',
      })
    }
    if (!location && defaultAddress?.latitude && defaultAddress?.longitude && defaultAddress?.address) {
      setLocation({
        latitude:  defaultAddress.latitude,
        longitude: defaultAddress.longitude,
        address:   defaultAddress.address,
      })
    }
  }, [defaultAddress]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── skip login step when already authenticated ──────────────────────────────
  useEffect(() => {
    if (isAuthenticated && currentStep === 1) setCurrentStep(2)
  }, [isAuthenticated, currentStep])

  // ── kick back to login when session expires ─────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated && currentStep !== 1) setCurrentStep(1)
  }, [isAuthenticated, currentStep])

  // ── pre-fill location from userLatLong ──────────────────────────────────────
  useEffect(() => {
    if (isAuthenticated && userLatLong && !location) {
      setLocation({
        latitude:  userLatLong.lat,
        longitude: userLatLong.long,
        address:   user?.addresses?.[0]?.address_1 || user?.adresses?.[0]?.address_1 || '',
      })
    }
  }, [isAuthenticated, userLatLong, location, user])



  // ── derived: deduplicated address list ─────────────────────────────────────
  const mappedAddresses = (() => {
    const all = backendAddresses || []
    const unique = all.filter((addr, idx, arr) => {
      if (addr.id)                 return idx === arr.findIndex(a => a.id === addr.id)
      if (addr.latitude && addr.longitude)
                                   return idx === arr.findIndex(a => a.latitude === addr.latitude && a.longitude === addr.longitude)
      if (addr.address_1)          return idx === arr.findIndex(a => a.address_1 === addr.address_1)
      return true
    })
    if (!unique.some(a => a.isDefault) && unique.length > 0) unique[0].isDefault = true
    return unique
  })()

    // ── auto-select first saved address on step 3 ───────────────────────────────
  useEffect(() => {
    if (currentStep === 3 && mappedAddresses.length > 0 && !selectedAddress) {
      const def = mappedAddresses.find(a => a.isDefault) || mappedAddresses[0]
      setSelectedAddress(def)
      // Use both lat/long and latitude/longitude for compatibility
      const lat = def.lat || def.latitude
      const long = def.long || def.longitude
      const addr = def.address_1 || def.address
      setLocation({ latitude: lat, longitude: long, address: addr })
      // Auto-confirm if address has valid location data
      if (lat && long && addr && 
          lat !== 0 && long !== 0 && 
          !isNaN(lat) && !isNaN(long)) {
        setIsAddressConfirmed(true)
      }
    }
  }, [currentStep, mappedAddresses.length]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── derived: order summary ──────────────────────────────────────────────────
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0)
  const tax      = subtotal * 0.08

  const loyaltyDiscount = redeemedRewards
    .filter(r => r.type === 'discount')
    .reduce((sum, r) => {
      const isPercent = typeof r.isPercent === 'boolean' ? r.isPercent : (r.id === 'discount10' || r.id === 'discount25')
      return sum + (isPercent ? ((r.value || 0) / 100) * subtotal : (r.value || 0))
    }, 0)

  const hasFreeShipping = redeemedRewards.some((r: any) => r.type === 'freeShipping')
  const rawShipping     = SHIPPING_COSTS[shippingMethod ?? ''] ?? 0
  const shippingCost    = hasFreeShipping ? 0 : rawShipping
  const total           = Math.max(0, subtotal - loyaltyDiscount) + tax + shippingCost

  const orderSummary = {
    subtotal:  Math.max(0, subtotal - loyaltyDiscount),
    tax,
    shipping:  shippingCost,
    total,
  }

  // ── step guards ─────────────────────────────────────────────────────────────
  const canGoToStep = (stepNum: number) => {
    if (stepNum === 1) return true
    if (stepNum === 2) return isAuthenticated
    // Step 3 (Location) only required for delivery
    if (stepNum === 3) {
      if (!isAuthenticated || !customerInfo || !shippingMethod) return false
      // If pickup/dine-in, skip location requirement
      const isPickup = shippingMethod === 'Pickup in Store' || shippingMethod === 'Dine in'
      return isPickup || (!!location && isAddressConfirmed)
    }
    if (stepNum === 4) {
      if (!isAuthenticated || !customerInfo || !shippingMethod) return false
      const isPickup = shippingMethod === 'Pickup in Store' || shippingMethod === 'Dine in'
      return isPickup || (!!location && isAddressConfirmed)
    }
    if (stepNum === 5) {
      if (!isAuthenticated || !customerInfo || !shippingMethod || !paymentMethod) return false
      const isPickup = shippingMethod === 'Pickup in Store' || shippingMethod === 'Dine in'
      return isPickup || (!!location && isAddressConfirmed)
    }
    return false
  }

  // ── handlers ────────────────────────────────────────────────────────────────

  const handleLocationSet = async (loc: any) => {
    try {
      const result = await checkLocation(loc)
      if (result.meta.requestStatus === 'fulfilled') {
        setLocation(loc)
        setCurrentStep(3)
      } else {
        setLocation(null)
      }
    } catch {
      setLocation(null)
    }
  }

  const handleShippingSelect = (option: any) => {
    dispatch(setShippingMethod(option.name))
    setCurrentStep(3)
  }

  const handlePaymentSelect = (method: 'card' | 'cash' | 'Payment in store') => {
    dispatch(setPaymentMethod(method))
    setCardError('')
    setCardDetails({ number: '', expiry: '', cvv: '' })
    if (method !== 'card') setCurrentStep(4)
  }

  const handleCardInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardDetails(prev => ({ ...prev, [e.target.id]: e.target.value }))
  }

  const handleCardContinue = () => {
    if (!/^\d{16}$/.test(cardDetails.number))   { setCardError('Card number must be 16 digits'); return }
    if (!/^\d{2}\/\d{2}$/.test(cardDetails.expiry)) { setCardError('Expiry must be MM/YY');        return }
    if (!/^\d{3}$/.test(cardDetails.cvv))        { setCardError('CVV must be 3 digits');            return }
    setCardError('')
    setCurrentStep(5)
  }

  const handleCustomerInfoSet = (info: any, shipping: string) => {
    setCustomerInfo(info)
    dispatch(setShippingMethod(shipping))

    const isPickup = shipping === 'Pickup in Store' || shipping === 'Dine in'
    if (isPickup) {
      if (!selectedBranchId || !selectedRegionId || !selectedBranchTime) {
        notify('error', isArabic
          ? 'يرجى اختيار الفرع وموعد الحضور قبل المتابعة'
          : 'Please select a branch and preferred time before continuing')
        setShowBranchModal(true)
        return
      }
      if (paymentMethod === 'cash') dispatch(setPaymentMethod('Payment in store'))
    } else {
      if (paymentMethod === 'Payment in store') dispatch(setPaymentMethod('cash'))
    }

    const exists = addresses.some(a =>
      a.name === info.name && a.phone === info.phone &&
      a.street === info.street && a.city === info.city && a.region === info.region
    )
    if (!exists) {
      addAddress({
        id:        Date.now().toString(),
        userId:    user?.id || 'guest',
        name:      info.name,
        phone:     info.phone,
        street:    info.street,
        city:      info.city,
        region:    info.region,
        country:   info.country || '',
        notes:     info.notes || '',
        isDefault: addresses.length === 0,
      })
    }

    setCurrentStep(isPickup ? 4 : 3)
  }

  const handleConfirmAddress = () => {
    // Only block if notification was recently shown (within last second)
    if (notificationShownRef.current) return

    if (!selectedAddress) {
      notificationShownRef.current = true
      notify('error', isArabic ? 'يرجى اختيار عنوان أولاً' : 'Please select an address first')
      setTimeout(() => { notificationShownRef.current = false }, 1000)
      return
    }

    // Check location data from both location object and selectedAddress
    const lat = location?.latitude || selectedAddress?.lat || selectedAddress?.latitude
    const long = location?.longitude || selectedAddress?.long || selectedAddress?.longitude
    const addr = location?.address || selectedAddress?.address_1 || selectedAddress?.address

    const validLat  = lat && lat !== 0 && !isNaN(lat)
    const validLong = long && long !== 0 && !isNaN(long)
    const validAddr = addr && typeof addr === 'string' && addr.trim().length > 0

    if (!validLat || !validLong || !validAddr) {
      notificationShownRef.current = true
      notify('error', isArabic
        ? 'يجب إدخال الموقع داخل العنوان. يرجى تعديل العنوان وإضافة الموقع.'
        : 'Location data is missing. Please edit the address and add location.')
      setEditAddress(selectedAddress)
      setTimeout(() => { notificationShownRef.current = false }, 1000)
      return
    }

    setIsAddressConfirmed(true)
    setCurrentStep(4)
  }

  const handlePlaceOrder = async (_reviewData: any) => {
    if (isPlacingOrderRef.current || isPlacingOrder) {
      console.warn('Order is already being placed, ignoring duplicate invocation');
      return;
    }

    const currentToken = token || (typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '')
    if (!currentToken) {
      notify('error', isArabic ? 'يرجى تسجيل الدخول أولاً' : 'Please log in first')
      setCurrentStep(1)
      return
    }

    const isPickup = shippingMethod === 'Pickup in Store' || shippingMethod === 'Pickup'
    const isDineIn = shippingMethod === 'Dine in'

    let payload: CheckoutPayload
    const payment_method = paymentMethod === 'card' ? 'card' : 'cod'

    if (isDineIn) {
      if (!selectedRegionId || !selectedBranchId) {
        notify('error', isArabic ? 'يرجى اختيار الفرع والمنطقة' : 'Please select area and branch')
        setShowBranchModal(true)
        return
      }
      payload = {
        fulfillment_type: 'din_in',
        region_id: Number(selectedRegionId),
        branch_id: Number(selectedBranchId),
        reservation_date: reservationDate || new Date().toISOString().split('T')[0],
        reservation_time: selectedBranchTime || reservationTime || '19:00',
        payment_method,
      }
    } else if (isPickup) {
      if (!selectedRegionId || !selectedBranchId) {
        notify('error', isArabic ? 'يرجى اختيار الفرع والمنطقة' : 'Please select area and branch')
        setShowBranchModal(true)
        return
      }
      payload = {
        fulfillment_type: 'pickup',
        region_id: Number(selectedRegionId),
        branch_id: Number(selectedBranchId),
        reservation_date: reservationDate || new Date().toISOString().split('T')[0],
        reservation_time: selectedBranchTime || reservationTime || '19:00',
        payment_method,
      }
    } else {
      // Delivery
      const addressId = selectedAddress?.id || defaultAddress?.id
      if (!addressId) {
        notify('error', isArabic ? 'يرجى اختيار عنوان التوصيل' : 'Please select a delivery address')
        setCurrentStep(3)
        return
      }
      payload = {
        fulfillment_type: 'delivery',
        address_id: Number(addressId),
        payment_method,
      }
    }

    isPlacingOrderRef.current = true
    setIsPlacingOrder(true)

    try {
      // 1. Pre-check: Ensure server cart has items before checkout
      if (cartItems.length > 0) {
        try {
          const serverCart = await getCartItemsApi();
          const serverItems = serverCart?.data?.items || [];
          if (serverItems.length === 0) {
            console.log('🛒 Server cart is empty, syncing items before checkout...');
            await syncItemsToCartApi(cartItems);
          }
        } catch (e) {
          console.warn('Pre-checkout cart check error, attempting sync:', e);
          await syncItemsToCartApi(cartItems).catch(() => {});
        }
      }

      // 2. Call checkout API (with auto-retry on 'Cart is empty')
      let response: any;
      try {
        response = await processCheckout(payload, currentToken);
      } catch (firstErr: any) {
        const errMsg = String(firstErr?.message || '').toLowerCase();
        if (errMsg.includes('cart is empty') && cartItems.length > 0) {
          console.log('🔄 Server indicated cart is empty. Re-syncing cart items and retrying checkout...');
          await syncItemsToCartApi(cartItems);
          response = await processCheckout(payload, currentToken);
        } else {
          throw firstErr;
        }
      }

      const order = response?.data?.order

      const newOrderId = order?.id ? String(order.id) : Date.now().toString()

      const createdOrder = {
        id:             newOrderId,
        order_key:      order?.order_key,
        userId:         user?.id || 'guest',
        items:          cartItems,
        total:          order?.total ? parseFloat(order.total) : orderSummary.total,
        subtotal:       order?.subtotal ? Number(order.subtotal) : orderSummary.subtotal,
        shipping:       order?.shipping ? parseFloat(order.shipping) : orderSummary.shipping,
        tax:            order?.tax ? parseFloat(order.tax) : orderSummary.tax,
        shippingMethod,
        paymentMethod:  order?.payment_method || paymentMethod,
        address:        location?.address || selectedAddress?.address_1 || '',
        status:         order?.status || 'processing',
        createdAt:      order?.created_at || new Date().toISOString(),
        redeemedRewards: redeemedRewards.map(r => ({ ...r, orderId: newOrderId })),
        branch:         selectedBranch || (order?.branch_id ? String(order.branch_id) : undefined),
        preferredTime:  selectedBranchTime || reservationTime || undefined,
        reservation_date: reservationDate || undefined,
        reservation_time: selectedBranchTime || reservationTime || undefined,
      }

      try { dispatch(attachOrderIdToCurrentRedeemed(createdOrder.id)) } catch { /* ignore */ }
      createOrder(createdOrder)
      dispatch(setReview(_reviewData))

      // Award loyalty points
      try {
        const tier = LOYALTY_TIERS.reduce((acc, t) => (currentPoints >= t.minPoints ? t : acc))
        const pointsEarned = Math.floor(subtotal * tier.multiplier)
        dispatch(addPoints(pointsEarned))
        dispatch(attachOrderIdToCurrentRedeemed(createdOrder.id))
      } catch { /* ignore */ }

      // Clear cart everywhere: server API, Redux, localStorage, and React Query cache
      try {
        await clearCartHandler()
      } catch (e) {
        console.warn('Error clearing cart via useCart:', e)
      }
      try {
        await clearCartApi()
      } catch {}
      dispatch(clearCart())
      dispatch(setServerCartData({ count: 0, total: '0' }))
      if (typeof window !== 'undefined') {
        localStorage.removeItem('cart_items')
        localStorage.setItem('cart_items', '[]')
      }

      notify('success', isArabic ? 'تم تأكيد طلبك بنجاح' : 'Order placed successfully')

      // Redirect to payment URL if card payment has payment_url
      if (paymentMethod === 'card' && order?.payment_url) {
        window.location.href = order.payment_url
        return
      }

      router.push('/order-confirmation')
    } catch (error: any) {
      console.error('Order placement failed:', error)
      notify('error', error?.message || (isArabic ? 'فشل إتمام الطلب' : 'Failed to place order'))
    } finally {
      isPlacingOrderRef.current = false
      setIsPlacingOrder(false)
    }
  }

  // ── helpers ─────────────────────────────────────────────────────────────────

  const formatPrice = (price: number) => `E.L ${price.toFixed(2)}`

  function extractCityRegion(address: string) {
    if (!address) return { city: '', region: '' }
    const parts = address.split(',').map(s => s.trim()).filter(Boolean)
    return { region: parts[2] || '', city: parts[3] || '' }
  }

  function formatTime12Hour(timeString: string) {
    if (!timeString) return ''
    if (/^\d{2}:\d{2}$/.test(timeString)) {
      let [h, m] = timeString.split(':').map(Number)
      const ampm = h >= 12 ? 'PM' : 'AM'
      h = h % 12 || 12
      return `${h}:${m < 10 ? '0' + m : m} ${ampm}`
    }
    const date = new Date(timeString)
    if (isNaN(date.getTime())) return timeString
    let h = date.getHours()
    const m    = date.getMinutes()
    const ampm = h >= 12 ? 'PM' : 'AM'
    h = h % 12 || 12
    return `${h}:${m < 10 ? '0' + m : m} ${ampm}`
  }

  const defaultCustomerInfo = user ? {
    name:   user.name || user.username || '',
    phone:  user.phone_number || '',
    street: user.addresses?.[0]?.address_1 || user.adresses?.[0]?.address_1 || user.address || '',
    city:   user.city || user.addresses?.[0]?.city || user.adresses?.[0]?.city || '',
    region: user.states || user.addresses?.[0]?.state || user.adresses?.[0]?.state || '',
    notes:  '',
  } : undefined

  // ── expose ──────────────────────────────────────────────────────────────────
  return {
    // navigation
    router, locale, isArabic,
    // steps
    currentStep, setCurrentStep, canGoToStep,
    // location
    location, setLocation,
    // address
    selectedAddress, setSelectedAddress,
    isAddressConfirmed, setIsAddressConfirmed,
    editAddress, setEditAddress,
    showOutOfCoverageModal, setShowOutOfCoverageModal,
    mappedAddresses, backendAddresses: backendAddresses || [],
    addressesLoading, refetch,
    defaultAddress,
    // customer info
    customerInfo, setCustomerInfo, defaultCustomerInfo,
    // shipping/payment
    shippingMethod, paymentMethod,
    prevShippingMethod, setPrevShippingMethod,
    // branch modal
    showBranchModal, setShowBranchModal,
    selectedBranch, setSelectedBranch,
    selectedBranchId, setSelectedBranchId,
    selectedRegionId, setSelectedRegionId,
    reservationDate, setReservationDate,
    reservationTime, setReservationTime,
    selectedBranchTime, setSelectedBranchTime,
    timeInputRef,
    // card
    cardDetails, cardError,
    // order
    cartItems, orderSummary, loyaltyDiscount, isPlacingOrder,
    // handlers
    handleLocationSet, handleShippingSelect,
    handlePaymentSelect, handleCardInput, handleCardContinue,
    handleCustomerInfoSet, handleConfirmAddress, handlePlaceOrder,
    // utils
    formatPrice, formatTime12Hour, extractCityRegion,
    // auth
    isAuthenticated, user, token,
  }
}