import { useState, useEffect } from 'react'
import { getProfile, updateProfile, type ProfileData, type UpdateProfileData } from '@/services/profileService'

export const useProfile = (token: string) => {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchProfile = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getProfile(token)
      setProfile(data)
    } catch (err) {
      setError('Failed to fetch profile data')
    } finally {
      setLoading(false)
    }
  }

  const saveProfile = async (data: UpdateProfileData) => {
    try {
      setSaving(true)
      setError('')
      
      await updateProfile(data, token)
      await fetchProfile()
      
      return profile
    } catch (err) {
      setError('Failed to update profile')
      throw err
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchProfile()
    }
  }, [token])

  return {
    profile,
    loading,
    saving,
    error,
    fetchProfile,
    saveProfile,
    clearError: () => setError(''),
  }
}
