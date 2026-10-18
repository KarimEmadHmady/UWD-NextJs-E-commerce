import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/common/card/card";
import { Button } from "../common/Button/Button";
import { Truck, Store, Utensils, User as UserIcon, CheckCircle, Phone, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface CustomerInfoStepProps {
  onCustomerInfoSet: (info: any, shippingMethod: string) => void;
  initialInfo?: any;
  initialShippingMethod?: string;
  continueLabel?: string;
  onShippingSelected?: (method: string) => void;
}

export default function CustomerInfoStep({
  onCustomerInfoSet,
  initialInfo,
  initialShippingMethod,
  continueLabel,
  onShippingSelected,
}: CustomerInfoStepProps) {
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const { user } = useAuth();

  const [shippingMethod, setShippingMethod] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (initialShippingMethod) setShippingMethod(initialShippingMethod);
  }, [initialShippingMethod]);

  const customerName =
    initialInfo?.name ||
    user?.name ||
    user?.username ||
    (user ? `${(user as any).first_name || ''} ${(user as any).last_name || ''}`.trim() : '') ||
    (isArabic ? 'عميل' : 'Customer');

  const customerPhone =
    initialInfo?.phone ||
    user?.phone_number ||
    (user as any)?.phone ||
    '';

  const customerEmail =
    initialInfo?.email ||
    user?.email ||
    '';

  const handleSubmit = () => {
    if (!shippingMethod) {
      setFormError(isArabic ? 'يرجى اختيار طريقة الشحن / الاستلام' : 'Please select a fulfillment method');
      return;
    }
    setFormError('');

    if (onShippingSelected) onShippingSelected(shippingMethod);

    const customerData = {
      name: customerName,
      phone: customerPhone,
      email: customerEmail,
      street: initialInfo?.street || user?.address || '',
      city: initialInfo?.city || user?.city || '',
      region: initialInfo?.region || user?.states || '',
      notes: initialInfo?.notes || '',
    };

    onCustomerInfoSet(customerData, shippingMethod);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {isArabic ? 'طريقة الاستلام' : 'Fulfillment Method & Account Info'}
        </h2>
        <p className="text-gray-600">
          {isArabic ? 'اختر طريقة استلام طلبك للمتابعة' : 'Choose how you want to receive your order'}
        </p>
      </div>

      {/* Account Info Card (Read-only from User Login) */}
      {/* <Card className="border border-gray-200 shadow-xs bg-gray-50/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2 text-gray-900 font-bold">
              <UserIcon className="w-5 h-5 text-secondary" />
              {isArabic ? 'بيانات الحساب المسجل' : 'Account Details'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              {isArabic ? 'تم تسجيل الدخول' : 'Logged In'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700">
            <div className="flex items-center gap-2.5 bg-white p-3 rounded-lg border border-gray-100 shadow-2xs">
              <UserIcon className="w-4 h-4 text-gray-400 shrink-0" />
              <div>
                <span className="block text-xs text-gray-400">{isArabic ? 'الاسم' : 'Name'}</span>
                <span className="font-semibold text-gray-900">{customerName}</span>
              </div>
            </div>
            {customerPhone ? (
              <div className="flex items-center gap-2.5 bg-white p-3 rounded-lg border border-gray-100 shadow-2xs">
                <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">{isArabic ? 'رقم الهاتف' : 'Phone'}</span>
                  <span className="font-semibold text-gray-900" dir="ltr">{customerPhone}</span>
                </div>
              </div>
            ) : null}
            {customerEmail ? (
              <div className="flex items-center gap-2.5 bg-white p-3 rounded-lg border border-gray-100 shadow-2xs sm:col-span-2">
                <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">{isArabic ? 'البريد الإلكتروني' : 'Email'}</span>
                  <span className="font-semibold text-gray-900">{customerEmail}</span>
                </div>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card> */}

      {/* Fulfillment / Shipping Method Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-secondary" />
              {isArabic ? 'طريقة الشحن / الاستلام' : 'Fulfillment Method'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            <Button
              variant={shippingMethod === 'Standard' ? 'default' : 'outline'}
              className={shippingMethod === 'Standard' ? 'bg-secondary text-white' : ''}
              onClick={() => {
                setShippingMethod('Standard');
                if (onShippingSelected) onShippingSelected('Standard');
              }}
            >
              <span className="flex items-center gap-2">
                <Truck className="w-4 h-4" />
                {isArabic ? 'توصيل عادي (Delivery)' : 'Delivery'}
              </span>
            </Button>
            <Button
              variant={shippingMethod === 'Pickup in Store' ? 'default' : 'outline'}
              className={shippingMethod === 'Pickup in Store' ? 'bg-secondary text-white' : ''}
              onClick={() => {
                setShippingMethod('Pickup in Store');
                if (onShippingSelected) onShippingSelected('Pickup in Store');
              }}
            >
              <span className="flex items-center gap-2">
                <Store className="w-4 h-4" />
                {isArabic ? 'استلام من المطعم (Pickup)' : 'Pickup in Store'}
              </span>
            </Button>
            <Button
              variant={shippingMethod === 'Dine in' ? 'default' : 'outline'}
              className={shippingMethod === 'Dine in' ? 'bg-secondary text-white' : ''}
              onClick={() => {
                setShippingMethod('Dine in');
                if (onShippingSelected) onShippingSelected('Dine in');
              }}
            >
              <span className="flex items-center gap-2">
                <Utensils className="w-4 h-4" />
                {isArabic ? 'تناول في المطعم (Dine In)' : 'Dine in'}
              </span>
            </Button>
          </div>
          {shippingMethod === 'Pickup in Store' && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded text-red-800 text-[12px]">
              {isArabic ? (
                <>
                  📍 شكرًا لاختيارك الاستلام من المتجر! سيكون طلبك جاهزًا للاستلام حسب الموعد والفرع المحددين.
                </>
              ) : (
                <>
                  📍 Thanks for choosing pickup in store! Your order will be ready for collection according to chosen branch and time.
                </>
              )}
            </div>
          )}
          {shippingMethod === 'Dine in' && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded text-amber-900 text-[12px]">
              {isArabic ? (
                <>
                  🍽️ شكرًا لاختيارك تناول الوجبة في المطعم! سنكون بانتظارك في الفرع والموعد المحددين.
                </>
              ) : (
                <>
                  🍽️ Thanks for choosing dine-in! We will prepare your table at your chosen branch and time.
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {formError && <div className="text-red-500 text-sm font-medium">{formError}</div>}
      <Button onClick={handleSubmit} className="w-full bg-secondary hover:bg-primary py-3">
        <span className="flex items-center justify-center gap-2 w-full font-semibold">
          <CheckCircle className="w-4 h-4" />
          {continueLabel ? continueLabel : (isArabic ? 'متابعة' : 'Continue')}
        </span>
      </Button>
    </div>
  );
}
