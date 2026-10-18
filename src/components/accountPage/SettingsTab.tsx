"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card/card"
import { Button } from "@/components/common/Button/Button"
import { Shield, LogOut, User, Mail, Calendar, Edit2, Save, X } from "lucide-react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/common/avatar/avatar"
import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"
import { useProfile } from "@/hooks/useProfile"
import { updateAvatar } from "@/services/profileService"
import type { ProfileData, UpdateProfileData } from "@/services/profileService"

interface SettingsTabProps {
  isArabic: boolean
  editName: string
  editAvatar: string
  handleLogout: () => void
  token: string
  onProfileUpdate?: (profile: ProfileData) => void
}

export default function SettingsTab({
  isArabic,
  editName: initialName,
  editAvatar: initialAvatar,
  handleLogout,
  token,
  onProfileUpdate,
}: SettingsTabProps) {
  const router = useRouter()
  const { profile, loading, saving, error, saveProfile, clearError } = useProfile(token)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editForm, setEditForm] = useState<UpdateProfileData>({})
  const [forceUpdate, setForceUpdate] = useState(0)

  useEffect(() => {
    if (profile) {
      setEditForm({
        username: profile.username,
        email: profile.email,
        name: profile.name,
        first_name: profile.first_name,
        last_name: profile.last_name,
        avatar_url: profile.avatar_url,
      })
    }
  }, [profile?.id, profile?.username, profile?.email, profile?.name, profile?.first_name, profile?.last_name, profile?.avatar_url])

  const handleSaveProfile = async () => {
    try {
      // Handle avatar upload separately if changed
      if (editForm.avatar_url && editForm.avatar_url !== profile?.avatar_url) {
        // If it's a base64 string (from file upload), upload it separately
        if (editForm.avatar_url.startsWith('data:')) {
          // Convert base64 to File object
          const response = await fetch(editForm.avatar_url)
          const blob = await response.blob()
          const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' })
          
          const avatarResult = await updateAvatar(file, token)
          // Update the avatar_url in the form with the returned URL
          setEditForm(prev => ({ ...prev, avatar_url: avatarResult.avatar_url }))
        }
      }

      // Update profile fields (excluding avatar_url since it's handled separately)
      const profileData = {
        username: editForm.username,
        email: editForm.email,
        name: editForm.name,
        first_name: editForm.first_name,
        last_name: editForm.last_name,
      }

      const updatedProfile = await saveProfile(profileData)
      if (!updatedProfile) return

      // Merge the avatar URL if it was uploaded
      const finalProfile = {
        ...updatedProfile,
        avatar_url: editForm.avatar_url || updatedProfile.avatar_url,
      }

      setIsEditingProfile(false)
      setEditForm({
        username: finalProfile.username,
        email: finalProfile.email,
        name: finalProfile.name,
        first_name: finalProfile.first_name,
        last_name: finalProfile.last_name,
        avatar_url: finalProfile.avatar_url,
      })
      // Force re-render to ensure UI updates
      setForceUpdate(prev => prev + 1)
      if (onProfileUpdate) {
        onProfileUpdate(finalProfile)
      }
    } catch (err) {
      // Error is handled by the hook
    }
  }

  const handleEditFieldChange = (field: keyof UpdateProfileData, value: string | null) => {
    setEditForm(prev => ({ ...prev, [field]: value }))
    clearError()
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (ev) => {
        const result = ev.target?.result as string
        handleEditFieldChange('avatar_url', result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCancelEdit = () => {
    setIsEditingProfile(false)
    clearError()
    if (profile) {
      setEditForm({
        username: profile.username,
        email: profile.email,
        name: profile.name,
        first_name: profile.first_name,
        last_name: profile.last_name,
        avatar_url: profile.avatar_url,
      })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{isArabic ? 'إعدادات الحساب' : 'Account Settings'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary mx-auto"></div>
              <p className="mt-2 text-gray-600">{isArabic ? 'جاري التحميل...' : 'Loading...'}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isArabic ? 'إعدادات الحساب' : 'Account Settings'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {isEditingProfile ? (
            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }}>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar className="w-20 h-20 border">
                    <AvatarImage 
                      src={editForm.avatar_url || '/placeholder.svg'} 
                      alt="avatar"
                    />
                    <AvatarFallback className="text-lg font-medium text-secondary">
                      {editForm.name?.charAt(0)?.toUpperCase() || editForm.username?.charAt(0)?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <label className="absolute bottom-0 right-0 bg-secondary text-white p-1 rounded-full cursor-pointer hover:bg-primary">
                    <Edit2 className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                  </label>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{isArabic ? 'تغيير الصورة الشخصية' : 'Change Avatar'}</h3>
                  <p className="text-sm text-gray-600">{isArabic ? 'انقر على الأيقونة لتحميل صورة جديدة' : 'Click the icon to upload a new image'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">
                    {isArabic ? 'اسم المستخدم' : 'Username'}
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                    value={editForm.username || ''}
                    onChange={(e) => handleEditFieldChange('username', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">
                    {isArabic ? 'البريد الإلكتروني' : 'Email'}
                  </label>
                  <input
                    type="email"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                    value={editForm.email || ''}
                    onChange={(e) => handleEditFieldChange('email', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">
                    {isArabic ? 'الاسم الأول' : 'First Name'}
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                    value={editForm.first_name || ''}
                    onChange={(e) => handleEditFieldChange('first_name', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">
                    {isArabic ? 'الاسم الأخير' : 'Last Name'}
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                    value={editForm.last_name || ''}
                    onChange={(e) => handleEditFieldChange('last_name', e.target.value)}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="bg-secondary text-white" disabled={saving}>
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {isArabic ? 'جاري الحفظ...' : 'Saving...'}
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {isArabic ? 'حفظ' : 'Save'}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                >
                  <X className="w-4 h-4 mr-2" />
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="w-24 h-24 border">
                  <AvatarImage 
                    src={profile?.avatar_url || '/placeholder.svg'} 
                    alt="avatar"
                  />
                  <AvatarFallback className="text-xl font-medium text-secondary">
                    {profile?.name?.charAt(0)?.toUpperCase() || profile?.username?.charAt(0)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {profile?.name || profile?.username || 'User'}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-gray-600">@{profile?.username}</span>
                    {profile?.roles && profile.roles.length > 0 && (
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                        {profile.roles[0]}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setIsEditingProfile(true)}
                >
                  <Edit2 className="w-4 h-4 mr-2" />
                  {isArabic ? 'تعديل الملف الشخصي' : 'Edit Profile'}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">{isArabic ? 'اسم المستخدم' : 'Username'}</p>
                      <p className="font-medium text-gray-900">{profile?.username || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">{isArabic ? 'البريد الإلكتروني' : 'Email'}</p>
                      <p className="font-medium text-gray-900">{profile?.email || '-'}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{isArabic ? 'الاسم الكامل' : 'Full Name'}</p>
                    <p className="font-medium text-gray-900">
                      {profile?.first_name && profile?.last_name 
                        ? `${profile.first_name} ${profile.last_name}`
                        : profile?.name || '-'
                      }
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">{isArabic ? 'تاريخ التسجيل' : 'Registered Date'}</p>
                      <p className="font-medium text-gray-900">
                        {profile?.registered_date 
                          ? new Date(profile.registered_date).toLocaleDateString()
                          : '-'
                        }
                      </p>
                    </div>
                  </div>
                </div>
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