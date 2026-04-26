"use client";

import React from "react";
import { WobbleCard } from "../ui/wobble-card";
import { useParams } from 'next/navigation';

export function WobbleCardDemo() {
  const params = useParams();
  const locale = params?.locale as string || 'en';
  const isArabic = locale === 'ar';
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-7xl mx-auto w-full my-10 dir-ltr px-5" style={{
      direction: 'ltr'
    }}>
      <WobbleCard
        containerClassName="col-span-1 lg:col-span-2 h-full bg-red-800 min-h-[500px] lg:min-h-[300px]"
        className="bg-primary"
      >
        <div className="max-w-xs">
          <h2 className="text-right text-balance text-base md:text-xl lg:text-3xl font-semibold tracking-[-0.015em] text-white">
            {isArabic ? 'اكتشف أشهى لفائف القرفة والحلويات المخبوزة' : 'Discover the Most Delicious Cinnamon Rolls & Baked Sweets'}
          </h2>
          <p className="mt-4 text-right text-base/6 text-neutral-200">
            {isArabic ? 'استمتع بطعم لفائف القرفة الطازجة بوصفة سينابون الأصيلة. توصيل سريع لباب منزلك!' : 'Enjoy the taste of fresh cinnamon rolls with Cinnabon\'s original recipe. Fast delivery to your door!'}
          </p>
        </div>
        <img
          src="/static4.png"
          width={500}
          height={500}
          alt={isArabic ? "صورة لفائف القرفة" : "Cinnabon Cinnamon Roll Image"}
          className="absolute -right-4 lg:-right-[20%] grayscale filter -bottom-5 object-contain rounded-2xl"
        />
        <img
          src="/star-yellow.png"
          width={60}
          height={60}
          alt={isArabic ? "نجمة صفراء" : "Yellow Star"}
          className="absolute -left-6 top-8 w-16 h-16 opacity-80 transform rotate-12 z-10"
        />
      </WobbleCard>
      <WobbleCard containerClassName="col-span-1 min-h-[300px]">
        <h2 className="max-w-80 text-right text-balance text-base md:text-xl lg:text-3xl font-semibold tracking-[-0.015em] text-white">
          {isArabic ? 'عروض يومية على جميع منتجات سينابون' : 'Daily Offers on All Cinnabon Products'}
        </h2>
        <p className="mt-4 max-w-[26rem] text-right text-base/6 text-neutral-200">
          {isArabic ? 'استمتع بخصومات خاصة على لفائف القرفة والمشروبات والحلويات. تحقق من العروض الجديدة كل يوم!' : 'Enjoy special discounts on cinnamon rolls, beverages, and desserts. Check new offers every day!'}
        </p>
      </WobbleCard>
      <WobbleCard containerClassName="col-span-1 lg:col-span-3 bg-blue-900 min-h-[500px] lg:min-h-[600px] xl:min-h-[300px] bg-secondary">
        <div className="max-w-sm">
          <h2 className="max-w-sm md:max-w-lg text-right text-balance text-base md:text-xl lg:text-3xl font-semibold tracking-[-0.015em] text-white">
            {isArabic ? 'اطلب الآن من cinnabon.store أو اتصل على 16720' : 'Order Now from cinnabon.store or Call 16720'}
          </h2>
          <p className="mt-4 max-w-[26rem] text-right text-base/6 text-neutral-200">
            {isArabic ? 'اختر منتجك المفضل من سينابون، أضفه إلى سلة التسوق، وادفع إلكترونياً أو عند الاستلام. سعادتك هدفنا!' : 'Choose your favorite Cinnabon product, add to cart, and pay online or on delivery. Your happiness is our goal!'}
          </p>
        </div>
        <img
          src="/DSC05685.jpg"
          width={500}
          height={500}
          alt={isArabic ? "صورة سينابون" : "Cinnabon Image"}
          className="absolute -right-0 md:-right-[40%] lg:-right-[20%] -bottom-15 object-contain  rounded-2xl"
        />
        <img
          src="/Star_Green.png"
          width={60}
          height={60}
          alt={isArabic ? "نجمة خضراء" : "Green Star"}
          className="absolute -left-6 bottom-8 w-16 h-16 opacity-80 transform -rotate-12 z-10"
        />
      </WobbleCard>
    </div>
  );
}