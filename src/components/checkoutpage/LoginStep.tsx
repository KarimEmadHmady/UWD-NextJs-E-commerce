/**
 * LoginStep  (Step 1)
 * ───────────────────
 * Shown only when the user is not authenticated.
 * If the user IS authenticated the parent skips straight to step 2.
 */

import { useRouter } from 'next/navigation'
import { User, UserCheck } from 'lucide-react'

interface Props {
  locale:    string
  isArabic:  boolean
}

export default function LoginStep({ locale, isArabic }: Props) {
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center min-h-[300px]">
      <h2 className="text-2xl text-red-500 font-bold mb-4">
        {isArabic ? 'يرجى تسجيل الدخول أو إنشاء حساب' : 'Please Login or Register'}
      </h2>
      <p className="mb-6 text-gray-600">
        {isArabic
          ? 'يجب تسجيل الدخول للمتابعة في عملية الشراء.'
          : 'You must be logged in to continue checkout.'}
      </p>
      <div className="flex gap-4">
        <button
          onClick={() => router.push(`/${locale}/login?from=checkout`)}
          className="bg-secondary text-white px-6 py-2 rounded cursor-pointer flex items-center gap-2 hover:bg-primary transition-colors"
        >
          <UserCheck className="w-4 h-4" />
          {isArabic ? 'تسجيل الدخول' : 'Login'}
        </button>
        <button
          onClick={() => router.push(`/${locale}/register?from=checkout`)}
          className="bg-gray-200 text-gray-900 px-6 py-2 rounded cursor-pointer flex items-center gap-2 hover:bg-gray-300 transition-colors"
        >
          <User className="w-4 h-4" />
          {isArabic ? 'إنشاء حساب' : 'Register'}
        </button>
      </div>
    </div>
  )
}