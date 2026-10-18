"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card/card"
import { Button } from "@/components/common/Button/Button"
import { CustomButton } from "@/components/common/Button"
import { Input } from "@/components/common/input/input"
import { PhoneInput } from "@/components/common/input/phone-input"
import { Label } from "@/components/common/label/label"
import { MapPin, Phone, Edit, X, Star, Trash2 } from "lucide-react"
import LocationStep from "@/components/checkout/location-step"
import AddressEditModal from "@/components/checkout/address-edit-modal"
import { addAddressService, setDefaultAddressService, deleteAddressService } from "@/services/addressService"
import type { Address } from "@/types"

interface AddressesTabProps {
  allAddresses: Address[]
  addressesLoading: boolean
  isArabic: boolean
  token: string
  checkLocation: (loc: any) => Promise<any>
  locationCheckLoading: boolean
  notify: (type: string, msg: string) => void
  refetch: () => void
  showOutOfCoverageModal: boolean
  setShowOutOfCoverageModal: (v: boolean) => void
}

function parseCityStateFromAddress(address: string) {
  const parts = address.split(',').map((s) => s.trim())
  return {
    region: parts[2] || '',
    city: parts[3] || '',
  }
}

export default function AddressesTab({
  allAddresses,
  addressesLoading,
  isArabic,
  token,
  checkLocation,
  locationCheckLoading,
  notify,
  refetch,
  showOutOfCoverageModal,
  setShowOutOfCoverageModal,
}: AddressesTabProps) {
  const [showLocationModal, setShowLocationModal] = useState(false)
  const [addressForm, setAddressForm] = useState({
    name: '', phone: '', street: '', city: '', region: '', country: '', notes: '',
    location: null as null | { address: string; latitude: number; longitude: number },
    label: '',
  })
  const [locationCheckMsg, setLocationCheckMsg] = useState('')
  const [newLocation, setNewLocation] = useState<{ address: string; latitude: number; longitude: number } | null>(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [editAddress, setEditAddress] = useState<Address | null>(null)
  const [defaultAddressId, setDefaultAddressId] = useState<string | number>(() => {
    const firstDefault = allAddresses.find((a) => a.isDefault || a.is_default)?.id
    return firstDefault !== undefined && firstDefault !== null ? String(firstDefault) : (allAddresses[0]?.id ? String(allAddresses[0]?.id) : '')
  })
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    show: boolean
    addressId: string | number | null
    addressName: string
  }>({ show: false, addressId: null, addressName: '' })

  useEffect(() => {
    const backendDefault = allAddresses.find((a) => a.isDefault || a.is_default)?.id
    if (backendDefault !== undefined && backendDefault !== null) {
      setDefaultAddressId(String(backendDefault))
    }
  }, [allAddresses])

  const handleLocationSet = async (loc: any) => {
    setLocationCheckMsg('')
    setNewLocation(null)
    if (!loc) return
    const result = await checkLocation({ latitude: loc.latitude, longitude: loc.longitude, address: loc.address })
    if (result.meta?.requestStatus === 'fulfilled') {
      setLocationCheckMsg(isArabic ? '✔️ هذا العنوان ضمن نطاق خدماتنا.' : '✔️ This address is within our service area.');
      const checkPayload = result.payload as any;
      const checkData = typeof checkPayload === 'object' && checkPayload !== null ? checkPayload.data : null;
      const regionId = checkData?.region_id || checkData?.data?.region_id || checkData?.region?.id || checkData?.id;
      setNewLocation({ ...loc, region_id: regionId })
      setAddressForm((prev) => ({ ...prev, location: loc, region_id: regionId } as any))
    } else {
      setLocationCheckMsg(isArabic ? '❌ هذا العنوان خارج نطاق خدماتنا.' : '❌ This address is outside our service area.')
      setNewLocation(null)
      setAddressForm((prev) => ({ ...prev, location: null }))
      setShowOutOfCoverageModal(true)
    }
  }

  const handleSetDefault = async (addressId: string | number) => {
    try {
      const activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '');
      if (!activeToken) {
        notify('error', isArabic ? 'يجب تسجيل الدخول لتعيين العنوان الافتراضي!' : 'You must be logged in to set default address!')
        return
      }
      const res = await setDefaultAddressService(addressId, activeToken)
      const newDefaultId = res?.data?.default_address_id ?? res?.default_address_id ?? addressId;
      setDefaultAddressId(String(newDefaultId))
      notify('success', res?.message || (isArabic ? 'تم تعيين العنوان كافتراضي' : 'Address set as default'))
      if (typeof refetch === 'function') await refetch()
    } catch (e: any) {
      notify('error', e.message || (isArabic ? 'فشل تعيين العنوان الافتراضي!' : 'Failed to set default address!'))
    }
  }

  const handleDeleteAddress = async (addressId: string | number, addressName: string) => {
    if (!token) {
      notify('error', 'You must be logged in to delete address!')
      return
    }
    setDeleteConfirmModal({ show: true, addressId, addressName })
  }

  const confirmDeleteAddress = async () => {
    try {
      if (!deleteConfirmModal.addressId) return
      
      await deleteAddressService(deleteConfirmModal.addressId, token)
      notify('success', isArabic ? 'تم حذف العنوان بنجاح' : 'Address deleted successfully')
      setDeleteConfirmModal({ show: false, addressId: null, addressName: '' })
      if (typeof refetch === 'function') await refetch()
    } catch (e: any) {
      notify('error', e.message || 'Failed to delete address!')
    }
  }

  // Sort addresses to show default first
  const sortedAddresses = [...allAddresses].sort((a, b) => {
    if (String(defaultAddressId) === String(a.id)) return -1
    if (String(defaultAddressId) === String(b.id)) return 1
    return 0
  })

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{isArabic ? 'العناوين المحفوظة' : 'Saved Addresses'}</CardTitle>
        </CardHeader>
        <CardContent>
          {addressesLoading && (
            <div className="text-center text-gray-500 py-4">
              {isArabic ? 'جاري تحميل العناوين...' : 'Loading addresses...'}
            </div>
          )}
          <div className="flex justify-end mb-4">
            <CustomButton
              className="pb-[20px] cursor-pointer border-none outline-none"
              onClick={() => setShowLocationModal(true)}
            >
              {isArabic ? '+ إضافة عنوان جديد' : '+ Add New Address'}
            </CustomButton>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allAddresses.length === 0 && !addressesLoading && (
              <div className="text-gray-500 col-span-3 text-center">
                {isArabic ? 'لا يوجد عناوين.' : 'No addresses found.'}
              </div>
            )}
            {sortedAddresses.map((addr, idx) => {
              const isDefault = String(defaultAddressId) === String(addr.id)
              const displayName = addr.name || `${addr.first_name || ''} ${addr.last_name || ''}`.trim() || addr.label || '-'
              const displayAddress = addr.address || addr.address_1 || addr.street || addr.city || '-'
              return (
                <div
                  key={addr.id || idx}
                  className={`relative bg-white rounded-2xl shadow-sm hover:shadow-lg border transition-shadow duration-200 p-6 flex flex-col gap-2 ${
                    isDefault ? 'border-secondary ring-2 ring-secondary' : 'border-gray-200'
                  }`}
                  style={{ minHeight: 180 }}
                >
                  {isDefault && (
                    <span className="absolute top-2 right-2 bg-secondary text-white text-xs px-2 py-1 rounded-full z-10">
                      {isArabic ? 'افتراضي' : 'Default'}
                    </span>
                  )}
                  {addr.label && (
                    <span className="absolute -top-2 -left-3 bg-secondary text-white text-xs px-2 py-1 rounded-full z-10 shadow">
                      {addr.label}
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-8 right-2 cursor-pointer z-10"
                    onClick={() => setEditAddress(addr)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  {!isDefault && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 cursor-pointer z-10"
                      onClick={() => handleSetDefault(addr.id)}
                      title={isArabic ? 'تعيين كعنوان افتراضي' : 'Set as default'}
                    >
                      <Star className="w-4 h-4 text-gray-400 hover:text-yellow-500" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute bottom-2 right-2 cursor-pointer z-10"
                    onClick={() => handleDeleteAddress(addr.id, displayName)}
                    title={isArabic ? 'حذف العنوان' : 'Delete address'}
                  >
                    <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                  </Button>
                  <div className="flex flex-col mb-1">
                    <span className="text-xl font-bold text-gray-900">{displayName}</span>
                    {addr.email && <span className="text-xs text-gray-400">{addr.email}</span>}
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 text-sm mb-1">
                    <Phone className="w-4 h-4 text-red-400" />
                    <span className="font-medium">{addr.phone || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                    <MapPin className="w-4 h-4 text-red-500" />
                    <span className="break-words">{displayAddress}</span>
                  </div>
                  <div className="flex gap-2 text-gray-500 text-xs mt-2">
                    <span>{addr.city || '-'}</span>
                    <span>|</span>
                    <span>{addr.region || addr.state || '-'}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Add New Address Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-lg shadow-lg sm:w-[70%] w-[95%] h-[100%] overflow-y-auto p-6 relative">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
              onClick={() => setShowLocationModal(false)}
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-bold mb-4 text-gray-900">
              {isArabic ? 'إضافة عنوان جديد' : 'Add New Address'}
            </h2>
            <LocationStep
              onLocationSet={handleLocationSet}
              forceOutOfCoverageModal={showOutOfCoverageModal}
              onCloseOutOfCoverageModal={() => setShowOutOfCoverageModal(false)}
            />
{locationCheckMsg && (
  <>
    {locationCheckMsg.startsWith('✔️') ? (
      <div className="mt-2 relative overflow-hidden rounded-xl border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 px-4 py-3 shadow-md shadow-green-100">
        <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-emerald-400/10 pointer-events-none" />
        
        <div className="relative flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <div className="w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-md shadow-green-200">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="absolute inset-0 rounded-full bg-green-400/30 animate-ping" />
          </div>

          <span className="text-sm font-medium text-green-800">
            {locationCheckMsg.replace('✔️', '').trim()}
          </span>
        </div>
      </div>
    ) : (
      <div className="mt-2 text-sm text-secondary">
        {locationCheckMsg}
      </div>
    )}
  </>
)}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
              <div>
                <Label className="text-xs mb-1">Label</Label>
                <Input
                  name="label"
                  placeholder="Label (e.g. Home, Work)"
                  value={addressForm.label || ''}
                  onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs mb-1">Phone</Label>
                <PhoneInput
                  value={addressForm.phone || ''}
                  onChange={(value) => setAddressForm({ ...addressForm, phone: value })}
                  placeholder="Phone Number"
                  required
                />
              </div>
              <div>
                <Label className="text-xs mb-1">First Name</Label>
                <Input
                  name="firstName"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs mb-1">Last Name</Label>
                <Input
                  name="lastName"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs mb-1">Email</Label>
                <Input
                  name="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs mb-1">Region</Label>
                <Input
                  name="region"
                  placeholder="Region"
                  value={addressForm.region || ''}
                  onChange={(e) => setAddressForm({ ...addressForm, region: e.target.value })}
                />
              </div>
            </div>
            <Button
              className="mt-4 w-full bg-blue-600 hover:bg-blue-800 text-white cursor-pointer"
              onClick={async () => {
                if (!newLocation) {
                  notify('error', isArabic ? 'يرجى اختيار موقع صحيح ضمن نطاق خدماتنا!' : 'Please select a valid location within our service area!')
                  return
                }
                const activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '')
                if (!activeToken) {
                  notify('error', isArabic ? 'يجب تسجيل الدخول لإضافة عنوان!' : 'You must be logged in to add an address!')
                  return
                }
                if (!addressForm.label || !addressForm.phone || (!firstName && !addressForm.name)) {
                  notify('error', isArabic ? 'يرجى ملء جميع الحقول المطلوبة!' : 'Please fill all required fields!')
                  return
                }
                const { city, region } = parseCityStateFromAddress(newLocation.address)
                const payload = {
                  label: addressForm.label,
                  first_name: firstName || addressForm.name || 'User',
                  last_name: lastName || '',
                  name: `${firstName || addressForm.name || ''} ${lastName || ''}`.trim() || addressForm.label,
                  email: email || '',
                  phone: addressForm.phone,
                  address_1: newLocation.address,
                  address: newLocation.address,
                  street: newLocation.address,
                  address_2: '',
                  city: addressForm.city || city || '',
                  region: addressForm.region || region || '',
                  region_id: (newLocation as any).region_id || (addressForm as any).region_id || undefined,
                  country: addressForm.country || 'EG',
                  lat: newLocation.latitude,
                  long: newLocation.longitude,
                  is_default: allAddresses.length === 0,
                }
                try {
                  await addAddressService(payload as any, activeToken)
                  notify('success', isArabic ? 'تم حفظ العنوان بنجاح' : 'Address saved successfully')
                  if (typeof refetch === 'function') await refetch()
                  setShowLocationModal(false)
                  setAddressForm({ name: '', phone: '', street: '', city: '', region: '', country: '', notes: '', location: null, label: '' })
                  setLocationCheckMsg('')
                  setNewLocation(null)
                  setFirstName('')
                  setLastName('')
                  setEmail('')
                } catch (e: any) {
                  notify('error', e.message || (isArabic ? 'فشل حفظ العنوان!' : 'Failed to save address!'))
                }
              }}
              disabled={locationCheckLoading}
            >
              {locationCheckLoading ? 'Checking...' : 'Save Address'}
            </Button>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editAddress && (
        <AddressEditModal
          address={editAddress}
          token={token}
          onClose={() => setEditAddress(null)}
          onSave={refetch}
          forceOutOfCoverageModal={showOutOfCoverageModal}
          onCloseOutOfCoverageModal={() => setShowOutOfCoverageModal(false)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
              onClick={() => setDeleteConfirmModal({ show: false, addressId: null, addressName: '' })}
              aria-label={isArabic ? "إغلاق" : "Close"}
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                {isArabic ? 'حذف العنوان' : 'Delete Address'}
              </h2>
              
              <p className="text-gray-600 mb-6">
                {isArabic 
                  ? `هل أنت متأكد من حذف عنوان "${deleteConfirmModal.addressName}"؟ هذا الإجراء لا يمكن التراجع عنه.`
                  : `Are you sure you want to delete address "${deleteConfirmModal.addressName}"? This action cannot be undone.`
                }
              </p>
              
              <div className="flex gap-3 w-full">
                <Button
                  variant="outline"
                  className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
                  onClick={() => setDeleteConfirmModal({ show: false, addressId: null, addressName: '' })}
                >
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                  onClick={confirmDeleteAddress}
                >
                  {isArabic ? 'حذف' : 'Delete'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}