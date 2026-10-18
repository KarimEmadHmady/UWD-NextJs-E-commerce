/**
 * BranchModal
 * ───────────
 * Shown when the user picks "Pickup in Store" or "Dine in".
 * Allows selecting:
 * 1. Region / Area (e.g. Heliopolis, Nasr City, New Cairo)
 * 2. Branch (e.g. Domo 7 Plaza, El Merghany, etc.)
 * 3. Reservation Date
 * 4. Reservation Time
 */

import { useState, useEffect, useRef } from 'react'
import { Store, Calendar, Clock, MapPin, Loader2 } from 'lucide-react'
import { Button } from '@/components/common/Button/Button'
import { getAreas, getBranchesByArea, Area, Branch } from '@/services/branchService'

interface Props {
  isArabic: boolean
  fulfillmentType?: 'din_in' | 'pickup' | string
  selectedRegionId?: number | null
  selectedBranchId?: number | null
  selectedBranch?: string | null
  selectedBranchTime?: string | null
  reservationDate?: string | null
  onBranchChange?: (branchName: string) => void
  onTimeChange?: (time: string) => void
  onSelect?: (data: {
    regionId: number
    branchId: number
    branchName: string
    reservationDate: string
    reservationTime: string
  }) => void
  onConfirm?: () => void
  onCancel: () => void
}

export default function BranchModal({
  isArabic,
  fulfillmentType = 'pickup',
  selectedRegionId: initialRegionId,
  selectedBranchId: initialBranchId,
  selectedBranch: initialBranchName,
  selectedBranchTime: initialTime,
  reservationDate: initialDate,
  onBranchChange,
  onTimeChange,
  onSelect,
  onConfirm,
  onCancel,
}: Props) {
  const timeInputRef = useRef<HTMLInputElement>(null)
  const dateInputRef = useRef<HTMLInputElement>(null)

  // Today in YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0]

  const [areas, setAreas] = useState<Area[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [loadingAreas, setLoadingAreas] = useState(false)
  const [loadingBranches, setLoadingBranches] = useState(false)

  const [regionId, setRegionId] = useState<number | null>(initialRegionId || null)
  const [branchId, setBranchId] = useState<number | null>(initialBranchId || null)
  const [branchName, setBranchName] = useState<string>(initialBranchName || '')
  const [date, setDate] = useState<string>(initialDate || todayStr)
  const [time, setTime] = useState<string>(initialTime || '19:00')
  const [error, setError] = useState<string>('')

  // Load Areas on mount
  useEffect(() => {
    let isMounted = true
    setLoadingAreas(true)
    getAreas()
      .then((data) => {
        if (isMounted) {
          setAreas(data)
          // If initial region provided or only 1 region, pre-select
          if (initialRegionId) {
            setRegionId(initialRegionId)
          } else if (data.length > 0) {
            setRegionId(data[0].id)
          }
        }
      })
      .finally(() => {
        if (isMounted) setLoadingAreas(false)
      })
    return () => {
      isMounted = false
    }
  }, [initialRegionId])

  // Load Branches when region changes
  useEffect(() => {
    if (!regionId) {
      setBranches([])
      return
    }

    let isMounted = true
    setLoadingBranches(true)
    getBranchesByArea(regionId)
      .then((data) => {
        if (isMounted) {
          setBranches(data)
          if (initialBranchId && data.some((b) => b.id === initialBranchId)) {
            setBranchId(initialBranchId)
          } else if (data.length > 0) {
            setBranchId(data[0].id)
            setBranchName(data[0].title)
            if (onBranchChange) onBranchChange(data[0].title)
          } else {
            setBranchId(null)
            setBranchName('')
          }
        }
      })
      .finally(() => {
        if (isMounted) setLoadingBranches(false)
      })

    return () => {
      isMounted = false
    }
  }, [regionId])

  const handleRegionChange = (newRegionId: number) => {
    setRegionId(newRegionId)
    setBranchId(null)
    setBranchName('')
    setError('')
  }

  const handleBranchChange = (newBranchId: number) => {
    setBranchId(newBranchId)
    const found = branches.find((b) => b.id === newBranchId)
    const name = found ? found.title : ''
    setBranchName(name)
    if (onBranchChange) onBranchChange(name)
    setError('')
  }

  const handleTimeChange = (newTime: string) => {
    setTime(newTime)
    if (onTimeChange) onTimeChange(newTime)
    setError('')
  }

  const handleSave = () => {
    if (!regionId) {
      setError(isArabic ? 'يرجى اختيار المنطقة' : 'Please select an area')
      return
    }
    if (!branchId || !branchName) {
      setError(isArabic ? 'يرجى اختيار الفرع' : 'Please select a branch')
      return
    }
    if (!date) {
      setError(isArabic ? 'يرجى تحديد تاريخ الحجز' : 'Please select a reservation date')
      return
    }
    if (!time) {
      setError(isArabic ? 'يرجى تحديد الوقت' : 'Please select a reservation time')
      return
    }

    setError('')

    if (onSelect) {
      onSelect({
        regionId,
        branchId,
        branchName,
        reservationDate: date,
        reservationTime: time,
      })
    }

    if (onConfirm) {
      onConfirm()
    }
  }

  const isDineIn = fulfillmentType === 'din_in'

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
      <div 
        className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-lg text-start transition-all animate-in fade-in zoom-in-95 duration-200"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center gap-3 mb-4 pb-3 border-b">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center shrink-0">
            <Store className="w-6 h-6 text-secondary" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {isDineIn 
                ? (isArabic ? 'تفاصيل الحجز وتناول الطعام' : 'Dine-in & Reservation Details')
                : (isArabic ? 'اختيار الفرع وموعد الاستلام' : 'Choose Branch & Pickup Time')
              }
            </h3>
            <p className="text-xs text-gray-500">
              {isArabic ? 'يرجى تحديد الفرع وتاريخ ووقت الحضور' : 'Please specify the branch, date and time'}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 font-medium">
            {error}
          </div>
        )}

        <div className="space-y-4 text-gray-800">
          {/* 1. Region / Area */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-secondary" />
              {isArabic ? 'المنطقة' : 'Area / Region'}
            </label>
            <div className="relative">
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50 disabled:bg-gray-100"
                value={regionId || ''}
                onChange={(e) => handleRegionChange(Number(e.target.value))}
                disabled={loadingAreas}
              >
                <option value="" disabled>
                  {loadingAreas 
                    ? (isArabic ? 'جاري تحميل المناطق...' : 'Loading areas...') 
                    : (isArabic ? 'اختر المنطقة' : 'Select an area')
                  }
                </option>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
              {loadingAreas && (
                <Loader2 className="w-4 h-4 text-gray-400 animate-spin absolute right-3 top-3" />
              )}
            </div>
          </div>

          {/* 2. Branch */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
              <Store className="w-4 h-4 text-secondary" />
              {isArabic ? 'الفرع' : 'Branch'}
            </label>
            <div className="relative">
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50 disabled:bg-gray-100"
                value={branchId || ''}
                onChange={(e) => handleBranchChange(Number(e.target.value))}
                disabled={loadingBranches || !regionId || branches.length === 0}
              >
                <option value="" disabled>
                  {loadingBranches 
                    ? (isArabic ? 'جاري تحميل الفروع...' : 'Loading branches...') 
                    : branches.length === 0 
                      ? (isArabic ? 'لا توجد فروع متاحة في هذه المنطقة' : 'No branches available in this area')
                      : (isArabic ? 'اختر الفرع الأنسب لك' : 'Select a branch')
                  }
                </option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
              {loadingBranches && (
                <Loader2 className="w-4 h-4 text-gray-400 animate-spin absolute right-3 top-3" />
              )}
            </div>
          </div>

          {/* 3. Date & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Reservation Date */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-secondary" />
                {isArabic ? 'تاريخ الحجز' : 'Date'}
              </label>
              <input
                type="date"
                ref={dateInputRef}
                min={todayStr}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value)
                  setError('')
                }}
              />
            </div>

            {/* Reservation Time */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-secondary" />
                {isArabic ? 'الوقت المفضل' : 'Time'}
              </label>
              <input
                type="time"
                ref={timeInputRef}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
                value={time}
                onChange={(e) => handleTimeChange(e.target.value)}
                onClick={() => timeInputRef.current?.showPicker?.()}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end mt-6 pt-4 border-t">
          <Button variant="outline" onClick={onCancel} className="text-gray-700 px-5">
            {isArabic ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button 
            onClick={handleSave} 
            className="bg-secondary hover:bg-primary text-white px-6 font-semibold"
            disabled={!regionId || !branchId}
          >
            {isArabic ? 'تأكيد وحفظ' : 'Confirm & Save'}
          </Button>
        </div>
      </div>
    </div>
  )
}