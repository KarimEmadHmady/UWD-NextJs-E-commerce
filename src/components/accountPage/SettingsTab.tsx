"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card/card"
import { Button } from "@/components/common/Button/Button"
import { Shield, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"

interface SettingsTabProps {
  isArabic: boolean
  editName: string
  editAvatar: string
  handleLogout: () => void
}

export default function SettingsTab({
  isArabic,
  editName: initialName,
  editAvatar: initialAvatar,
  handleLogout,
}: SettingsTabProps) {
  const router = useRouter()
  const [editName, setEditName] = useState(initialName)
  const [editAvatar, setEditAvatar] = useState(initialAvatar)
  const [isEditingProfile, setIsEditingProfile] = useState(false)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isArabic ? 'إعدادات الحساب' : 'Account Settings'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditingProfile ? (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                setIsEditingProfile(false)
              }}
            >
              <div className="flex items-center gap-4">
                <img
                  src={editAvatar}
                  alt="avatar"
                  className="w-20 h-20 rounded-full object-cover border"
                />
                <label className="cursor-pointer bg-gray-100 px-3 py-2 rounded text-sm font-medium hover:bg-gray-200 text-black">
                  {isArabic ? 'تغيير الصورة' : 'Change Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        const reader = new FileReader()
                        reader.onload = (ev) => setEditAvatar(ev.target?.result as string)
                        reader.readAsDataURL(file)
                      }
                    }}
                  />
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-900">
                  {isArabic ? 'الاسم' : 'Name'}
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-secondary text-white">
                  {isArabic ? 'حفظ' : 'Save'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditingProfile(false)}
                >
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-4 mb-4">
              <img
                src={editAvatar}
                alt="avatar"
                className="w-20 h-20 rounded-full object-cover border"
              />
              <div>
                <div className="font-bold text-lg text-gray-900">{editName}</div>
                <Button
                  variant="outline"
                  className="mt-2"
                  onClick={() => setIsEditingProfile(true)}
                >
                  {isArabic ? 'تعديل الملف الشخصي' : 'Edit Profile'}
                </Button>
              </div>
            </div>
          )}

          <Button
            variant="outline"
            className="w-full justify-start bg-transparent cursor-pointer"
            onClick={() => router.push('/terms-conditions')}
          >
            <Shield className="w-4 h-4 mr-3" />
            {isArabic ? 'الشروط والأحكام' : 'Terms & Conditions'}
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start text-secondary hover:text-red-700 bg-transparent cursor-pointer"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-3" />
            {isArabic ? 'تسجيل الخروج' : 'Sign Out'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}