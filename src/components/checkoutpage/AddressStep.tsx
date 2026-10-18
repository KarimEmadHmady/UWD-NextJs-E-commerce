/**
 * AddressStep  (Step 2)
 * ─────────────────────
 * Address selector + "Continue" button that validates the selected address
 * before advancing to step 3.
 */

import { Edit } from 'lucide-react'
import { Button } from '@/components/common/Button/Button'
import CustomButton from '@/components/common/Button/CustomButton'
import AddressSelector from '@/components/checkout/address-selector'
import AddressEditModal from '@/components/checkout/address-edit-modal'

interface Props {
  isArabic:                boolean
  addressesLoading:        boolean
  allAddresses:            any[]
  selectedAddress:         any
  defaultAddressId?:       string
  user:                    any
  token:                   string
  location:                any
  showOutOfCoverageModal:  boolean
  editAddress:             any
  isAddressConfirmed:      boolean

  onAddAddress:            (addr: any) => Promise<void>
  onSelectAddress:         (addr: any) => void
  onEditAddress:           (addr: any) => void
  onCloseEdit:             () => void
  onSaveEdit:              () => void
  onCloseOutOfCoverage:    () => void
  onConfirm:               () => void
}

export default function AddressStep({
  isArabic,
  addressesLoading,
  allAddresses,
  selectedAddress,
  defaultAddressId,
  user,
  token,
  location,
  showOutOfCoverageModal,
  editAddress,
  isAddressConfirmed,
  onAddAddress,
  onSelectAddress,
  onEditAddress,
  onCloseEdit,
  onSaveEdit,
  onCloseOutOfCoverage,
  onConfirm,
}: Props) {
  return (
    <>
      {addressesLoading && (
        <div className="text-center text-gray-500 py-4">
          {isArabic ? 'جاري تحميل العناوين...' : 'Loading addresses...'}
        </div>
      )}

      <AddressSelector
        addresses={allAddresses}
        selectedId={selectedAddress?.id || ''}
        onAddAddress={onAddAddress}
        onSelect={onSelectAddress}
        defaultAddressId={defaultAddressId}
        user={user}
        token={token}
        renderAddressActions={(addr: any) => (
          <Button
            variant="ghost"
            size="icon"
            className="absolute cursor-pointer"
            onClick={() => onEditAddress(addr)}
          >
            <Edit className="w-4 h-4" />
          </Button>
        )}
        forceOutOfCoverageModal={showOutOfCoverageModal}
        onCloseOutOfCoverageModal={onCloseOutOfCoverage}
      />

      {editAddress && (
        <AddressEditModal
          address={editAddress}
          token={token}
          onClose={onCloseEdit}
          onSave={onSaveEdit}
          forceOutOfCoverageModal={showOutOfCoverageModal}
          onCloseOutOfCoverageModal={onCloseOutOfCoverage}
        />
      )}

      <div className="mt-6 flex justify-end">
        <CustomButton
          onClick={onConfirm}
          className="px-8 py-2 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed pb-[20px]"
          type="button"
          disabled={!selectedAddress}
        >
          {isArabic ? 'متابعة' : 'Continue'}
        </CustomButton>
      </div>
    </>
  )
}