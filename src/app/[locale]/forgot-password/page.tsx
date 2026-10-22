// src/app/[locale]/forgot-password/page.tsx
"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"
import { Phone, KeyRound, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, CheckCircle2, RotateCw, LogIn } from "lucide-react"
import { Button } from "@/components/common/Button/Button"
import { Input } from "@/components/common/input/input"
import { Label } from "@/components/common/label/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/common/card/card"
import { useNotifications } from '@/hooks/useNotifications'
import { forgotPassword, verifyResetOtp, resetPassword } from "@/services/authService"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const locale = useLocale()
  const isArabic = locale === 'ar'
  const { notify } = useNotifications()

  // Steps: 1: Phone -> 2: OTP -> 3: New Password -> 4: Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)

  // Form states
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [resetToken, setResetToken] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // UI status
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [resendTimer, setResendTimer] = useState(0)

  // Countdown timer for resend OTP
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [resendTimer])

  // Step 1: Send OTP to Phone
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    const cleanedPhone = phone.trim()
    if (!cleanedPhone) {
      setErrorMsg(isArabic ? 'يرجى إدخال رقم الهاتف' : 'Please enter your phone number')
      return
    }

    setLoading(true)
    try {
      const res = await forgotPassword(cleanedPhone)
      if (res.success) {
        notify('success', isArabic ? 'تم إرسال رمز التحقق بنجاح إلى هاتفك' : 'Verification code sent to your phone')
        setResendTimer(60)
        setStep(2)
      } else {
        setErrorMsg(res.message || (isArabic ? 'فشل إرسال رمز التحقق، يرجى التأكد من الرقم' : 'Failed to send OTP, please check the phone number'))
        notify('error', res.message || (isArabic ? 'رقم الهاتف غير مسجل أو حدث خطأ' : 'Phone number not registered or error occurred'))
      }
    } catch {
      setErrorMsg(isArabic ? 'حدث خطأ في الاتصال بالخادم' : 'Server connection error')
    } finally {
      setLoading(false)
    }
  }

  // Resend OTP in Step 2
  const handleResendOtp = async () => {
    if (resendTimer > 0 || loading) return
    setErrorMsg(null)
    setLoading(true)
    try {
      const res = await forgotPassword(phone.trim())
      if (res.success) {
        notify('success', isArabic ? 'تمت إعادة إرسال رمز التحقق' : 'OTP resent successfully')
        setResendTimer(60)
      } else {
        setErrorMsg(res.message)
      }
    } catch {
      setErrorMsg(isArabic ? 'فشل إعادة الإرسال' : 'Failed to resend')
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    const cleanedOtp = otp.trim()
    if (!cleanedOtp) {
      setErrorMsg(isArabic ? 'يرجى إدخال رمز التحقق' : 'Please enter the verification code')
      return
    }

    setLoading(true)
    try {
      const res = await verifyResetOtp(phone.trim(), cleanedOtp)
      if (res.success && res.data?.reset_token) {
        setResetToken(res.data.reset_token)
        notify('success', isArabic ? 'تم التحقق من الرمز بنجاح' : 'OTP verified successfully')
        setStep(3)
      } else {
        setErrorMsg(res.message || (isArabic ? 'رمز التحقق غير صحيح، يرجى المحاولة مرة أخرى' : 'Invalid OTP code, please try again'))
        notify('error', res.message || (isArabic ? 'رمز التحقق غير صحيح' : 'Invalid verification code'))
      }
    } catch {
      setErrorMsg(isArabic ? 'حدث خطأ أثناء التحقق من الرمز' : 'Error verifying OTP')
    } finally {
      setLoading(false)
    }
  }

  // Step 3: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!newPassword || newPassword.length < 6) {
      setErrorMsg(isArabic ? 'يجب أن لا تقل كلمة المرور عن 6 أحرف' : 'Password must be at least 6 characters')
      return
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg(isArabic ? 'كلمتا المرور غير متطابقتين' : 'Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const res = await resetPassword({
        phone: phone.trim(),
        reset_token: resetToken,
        new_password: newPassword,
      })

      if (res.success) {
        notify('success', isArabic ? 'تم تغيير كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول' : 'Password reset successfully! You can now log in.')
        setStep(4)
      } else {
        setErrorMsg(res.message || (isArabic ? 'فشل تغيير كلمة المرور' : 'Failed to reset password'))
        notify('error', res.message || (isArabic ? 'تعذر تعيين كلمة المرور' : 'Could not reset password'))
      }
    } catch {
      setErrorMsg(isArabic ? 'حدث خطأ أثناء تغيير كلمة المرور' : 'Error resetting password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6">
      <Card className="w-full max-w-md shadow-md border-gray-100 rounded-2xl overflow-hidden">
        
        {/* Step Progress Bar */}
        {step !== 4 && (
          <div className="bg-gray-100 h-1.5 w-full">
            <div
              className="bg-secondary h-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}

        {/* STEP 1: Enter Phone */}
        {step === 1 && (
          <>
            <CardHeader className="text-center pb-4">
              <div className="w-14 h-14 bg-red-50 text-secondary rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm border border-red-100">
                <Phone className="w-7 h-7" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                {isArabic ? 'استعادة كلمة المرور' : 'Reset Password'}
              </CardTitle>
              <CardDescription className="text-gray-600 text-sm mt-1">
                {isArabic
                  ? 'أدخل رقم هاتفك المسجل وسنرسل لك رمز تحقق OTP لإعادة تعيين كلمة المرور.'
                  : 'Enter your registered phone number to receive a verification OTP code.'}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold text-gray-700">
                    {isArabic ? 'رقم الهاتف' : 'Phone Number'}
                  </Label>
                  <div className="relative">
                    <Phone className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="01xxxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="ps-10 font-mono text-base tracking-wide"
                      autoFocus
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold text-center">
                    {errorMsg}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-secondary hover:bg-secondary/90 text-white py-3 rounded-xl shadow-md transition-all font-bold cursor-pointer"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{isArabic ? 'جاري الإرسال...' : 'Sending...'}</span>
                    </div>
                  ) : (
                    <span>{isArabic ? 'إرسال رمز التحقق' : 'Send Verification Code'}</span>
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="flex justify-center border-t border-gray-100 pt-4 text-sm text-gray-600">
              <Link
                href={`/${locale}/login`}
                className="inline-flex items-center gap-1.5 text-secondary hover:underline font-semibold"
              >
                {isArabic ? (
                  <>
                    <ArrowRight className="w-4 h-4" />
                    <span>العودة لتسجيل الدخول</span>
                  </>
                ) : (
                  <>
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Login</span>
                  </>
                )}
              </Link>
            </CardFooter>
          </>
        )}

        {/* STEP 2: Verify OTP */}
        {step === 2 && (
          <>
            <CardHeader className="text-center pb-4">
              <div className="w-14 h-14 bg-red-50 text-secondary rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm border border-red-100">
                <KeyRound className="w-7 h-7" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                {isArabic ? 'رمز التحقق (OTP)' : 'Enter OTP Code'}
              </CardTitle>
              <CardDescription className="text-gray-600 text-sm mt-1">
                {isArabic
                  ? `أدخل رمز التحقق المرسل في رسالة نصية إلى ${phone}`
                  : `Enter the code sent via SMS to ${phone}`}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="otp" className="text-sm font-semibold text-gray-700">
                      {isArabic ? 'رمز التحقق' : 'Verification Code'}
                    </Label>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs text-secondary hover:underline cursor-pointer"
                    >
                      {isArabic ? 'تغيير الرقم' : 'Change Phone'}
                    </button>
                  </div>

                  <div className="relative">
                    <Input
                      id="otp"
                      type="text"
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      maxLength={8}
                      className="text-center text-2xl font-mono tracking-[0.4em] font-bold h-12"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Resend Timer */}
                <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
                  <span>{isArabic ? 'لم يصلك الرمز؟' : "Didn't receive code?"}</span>
                  {resendTimer > 0 ? (
                    <span className="font-semibold text-gray-600 font-mono">
                      {isArabic ? `إعادة الإرسال بعد (${resendTimer}ث)` : `Resend in (${resendTimer}s)`}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="text-secondary font-bold hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>{isArabic ? 'إعادة إرسال الرمز' : 'Resend Code'}</span>
                    </button>
                  )}
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold text-center">
                    {errorMsg}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-secondary hover:bg-secondary/90 text-white py-3 rounded-xl shadow-md transition-all font-bold cursor-pointer"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{isArabic ? 'جاري التحقق...' : 'Verifying...'}</span>
                    </div>
                  ) : (
                    <span>{isArabic ? 'تأكيد الرمز والمتابعة' : 'Verify & Continue'}</span>
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="flex justify-center border-t border-gray-100 pt-4 text-sm text-gray-600">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-gray-500 hover:text-gray-900 text-xs cursor-pointer"
              >
                {isArabic ? '← العودة للخطوة السابقة' : '← Back to previous step'}
              </button>
            </CardFooter>
          </>
        )}

        {/* STEP 3: Set New Password */}
        {step === 3 && (
          <>
            <CardHeader className="text-center pb-4">
              <div className="w-14 h-14 bg-red-50 text-secondary rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm border border-red-100">
                <Lock className="w-7 h-7" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                {isArabic ? 'كلمة المرور الجديدة' : 'Set New Password'}
              </CardTitle>
              <CardDescription className="text-gray-600 text-sm mt-1">
                {isArabic
                  ? 'أدخل كلمة المرور الجديدة وقم بتأكيدها لإتمام الاستعادة.'
                  : 'Enter and confirm your new password to complete the reset.'}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* New Password */}
                <div className="space-y-1.5">
                  <Label htmlFor="new-password" className="text-sm font-semibold text-gray-700">
                    {isArabic ? 'كلمة المرور الجديدة' : 'New Password'}
                  </Label>
                  <div className="relative">
                    <Lock className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <Input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                      className="ps-10 pe-10"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password" className="text-sm font-semibold text-gray-700">
                    {isArabic ? 'تأكيد كلمة المرور الجديدة' : 'Confirm New Password'}
                  </Label>
                  <div className="relative">
                    <Lock className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      className="ps-10 pe-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold text-center">
                    {errorMsg}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-secondary hover:bg-secondary/90 text-white py-3 rounded-xl shadow-md transition-all font-bold cursor-pointer"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{isArabic ? 'جاري الحفظ...' : 'Saving...'}</span>
                    </div>
                  ) : (
                    <span>{isArabic ? 'تغيير كلمة المرور' : 'Reset Password'}</span>
                  )}
                </Button>
              </form>
            </CardContent>
          </>
        )}

        {/* STEP 4: Success Screen */}
        {step === 4 && (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              {isArabic ? 'تم تغيير كلمة المرور بنجاح!' : 'Password Reset Successful!'}
            </h2>
            <p className="text-sm text-gray-600">
              {isArabic
                ? 'تم تحديث كلمة المرور لحسابك بنجاح. يمكنك الآن تسجيل الدخول ببياناتك الجديدة.'
                : 'Your password has been successfully updated. You can now log in with your new credentials.'}
            </p>

            <div className="pt-4">
              <Button
                onClick={() => router.push(`/${locale}/login`)}
                className="w-full bg-secondary hover:bg-secondary/90 text-white py-3 rounded-xl shadow-md font-bold cursor-pointer"
              >
                <LogIn className="w-4 h-4 me-2" />
                <span>{isArabic ? 'تسجيل الدخول الآن' : 'Log In Now'}</span>
              </Button>
            </div>
          </div>
        )}

      </Card>
    </div>
  )
}
