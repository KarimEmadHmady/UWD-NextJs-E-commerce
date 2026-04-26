/**
 * BranchModal
 * ───────────
 * Shown when the user picks "Pickup in Store" or "Dine in" and hasn't
 * selected a branch + time yet.
 */

import { useRef } from 'react'
import { Store } from 'lucide-react'
import { Button } from '@/components/common/Button/Button'

interface Props {
  isArabic:           boolean
  selectedBranch:     string | null
  selectedBranchTime: string | null
  onBranchChange:     (v: string) => void
  onTimeChange:       (v: string) => void
  onConfirm:          () => void
  onCancel:           () => void
}

export default function BranchModal({
  isArabic, selectedBranch, selectedBranchTime,
  onBranchChange, onTimeChange, onConfirm, onCancel,
}: Props) {
  const timeInputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999]">
      <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md text-center">
        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Store className="w-7 h-7 text-secondary" />
        </div>
        <h3 className="text-2xl font-bold mb-2 text-gray-900">
          {isArabic ? 'اختيار الفرع والوقت' : 'Choose Branch and Time'}
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          {isArabic ? 'يجب اختيار الفرع الأنسب لك' : 'Please choose your most convenient branch'}
        </p>

        <div className="text-left space-y-4">
          {/* Branch select */}
          <div>
            <label className="block text-gray-900 text-sm font-medium mb-1">
              {isArabic ? 'الفرع' : 'Branch'}
            </label>
            <select
              className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
              value={selectedBranch || ''}
              onChange={(e) => onBranchChange(e.target.value)}
            >
              <option value="" disabled>{isArabic ? 'اختر الفرع' : 'Select a branch'}</option>
              <option value={isArabic ? 'مصر الجديدة' : 'Heliopolis'}>{isArabic ? 'مصر الجديدة' : 'Heliopolis'}</option>
              <option value={isArabic ? 'الدقي' : 'Dokki'}>{isArabic ? 'الدقي' : 'Dokki'}</option>
              <option value={isArabic ? 'التجمع' : 'Settlement'}>{isArabic ? 'التجمع' : 'Settlement'}</option>
            </select>
          </div>

          {/* Time input */}
          <div>
            <label className="block text-gray-900 text-sm font-medium mb-1">
              {isArabic ? 'الوقت المفضل' : 'Preferred Time'}
            </label>
            <input
              type="time"
              ref={timeInputRef}
              className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
              value={selectedBranchTime || ''}
              onChange={(e) => onTimeChange(e.target.value)}
              onClick={() => timeInputRef.current?.showPicker?.()}
            />
          </div>
        </div>

        <div className="flex gap-3 justify-center mt-5">
          <Button variant="outline" onClick={onCancel} className="text-gray-700">
            {isArabic ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button onClick={onConfirm} className="bg-secondary hover:bg-primary text-white">
            {isArabic ? 'تأكيد' : 'Confirm'}
          </Button>
        </div>
      </div>
    </div>
  )
}