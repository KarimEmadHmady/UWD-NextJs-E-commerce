"use client"
// src/app/[locale]/page.tsx
import CategorySection from '@/components/category/category-section';
import { convertApiProductToUI, products as fallbackProducts } from '@/components/product/product-data';
import ShopProductCard from '@/components/product/ShopProductCard/ShopProductCard';
import ProductListItem from '@/components/shop/product-list-item';
import { useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import RevealOnScroll from '@/components/common/RevealOnScroll';
import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { WobbleCardDemo } from '@/components/common/ui/WobbleCardDemo';
import { useAllProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import Skeleton from '@/components/common/Skeleton';
import CustomButton from '@/components/common/Button/CustomButton';
import type { Category } from '@/types/category';

// ─── Constants ────────────────────────────────────────────────────────────────

const SLIDE_INTERVAL = 4000;

const SLIDES = [
  '/483367061_624539500403532_7648628506745459953_n.png',
  '/DSC05685.jpg',
  '/4sec-star43.png',
];

const MOCK_CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'رولز',
    slug: 'rolls',
    description: 'كلاسيك رول وشوكولاتة',
    count: 12,
    parent: 0,
    image: '/star-yellow.png',
  },
  {
    id: 2,
    name: 'باكدج',
    slug: 'packages',
    description: 'عروض وباكدج مميزة',
    count: 8,
    parent: 0,
    image: '/Star_Green.png',
  },
  {
    id: 3,
    name: 'مشروبات',
    slug: 'drinks',
    description: 'مشروبات باردة وساخنة',
    count: 6,
    parent: 0,
    image: '/star-yellow.png',
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

const ProductSkeleton = () => (
  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="bg-white rounded-lg shadow-md p-4">
        <Skeleton className="w-full h-48 mb-4" />
        <Skeleton className="w-3/4 h-4 mb-2" />
        <Skeleton className="w-1/2 h-4 mb-2" />
        <Skeleton className="w-1/3 h-4" />
      </div>
    ))}
  </div>
);

// ─── Hero Slider ──────────────────────────────────────────────────────────────

interface HeroSliderProps {
  isArabic: boolean;
  locale: string;
  onOrderClick: () => void;
}

const HeroSlider = ({ isArabic, locale, onOrderClick }: HeroSliderProps) => {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_INTERVAL);
  }, []);

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [resetTimer]);

  const goTo = (index: number) => { setCurrent(index); resetTimer(); };
  const prev = () => goTo((current - 1 + SLIDES.length) % SLIDES.length);
  const next = () => goTo((current + 1) % SLIDES.length);

  return (
    <div className="relative overflow-hidden w-full max-w-full">
      <img className="absolute -top-4 -left-4 z-10 pointer-events-none max-w-[120px] sm:max-w-[200px]"
        src="https://cdn.rareblocks.xyz/collection/celebration/images/features/1/wavey-lines.svg"
        alt="" aria-hidden="true" />
      <section
        className="relative overflow-hidden bg-black h-[48vh] sm:h-[70vh] mx-3 my-4 sm:m-6 rounded-2xl sm:rounded-[30px]"
        aria-label={isArabic ? 'display images' : 'Image slideshow'}
      >

      {/* Slides */}
      <div className="relative h-full overflow-hidden rounded-lg">
        
        {SLIDES.map((src, index) => (
          <div
            key={index}
            aria-hidden={index !== current}
            className={` absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === current ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              className="block w-full h-full object-cover object-center"
              src={src}
              alt={isArabic ? `سينابون ${index + 1}` : `Cinnabon ${index + 1}`}
              loading={index === 0 ? 'eager' : 'lazy'}
            />
            <div
              className={`absolute inset-0 hidden md:block ${
                locale === 'ar'
                  ? 'bg-gradient-to-l from-black/50 to-transparent'
                  : 'bg-gradient-to-r from-black/50 to-transparent'
              }`}
            />
            <div className="absolute inset-0 block bg-black/60 md:hidden" />
          </div>
        ))}
      </div>

      {/* Prev arrow */}
      <button
        onClick={prev}
        aria-label={isArabic ? 'الشريحة السابقة' : 'Previous slide'}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300 z-20"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Next arrow */}
      <button
        onClick={next}
        aria-label={isArabic ? 'الشريحة التالية' : 'Next slide'}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300 z-20"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => goTo(index)}
            aria-label={`${isArabic ? 'الشريحة' : 'Slide'} ${index + 1}`}
            aria-current={index === current ? 'true' : undefined}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === current ? 'bg-white scale-110' : 'bg-white/50'
            }`}
          />
        ))}
      </div>

      {/* Text overlay */}
      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <div className={`text-center px-4 ${locale === 'ar' ? 'md:text-right' : 'md:text-left'}`}>
          <h2 className="text-2xl font-bold leading-tight text-white sm:text-2xl lg:text-7xl text-center">
            {isArabic ? 'سينابون' : 'CINNABON'}
          </h2>
          <p className="mt-8 text-2xl text-gray-200 text-center">
            {isArabic ? 'Cafe.Bakery' : 'Cafe.Bakery'}
          </p>
          <div className="mt-8 lg:mt-12 flex flex-col items-center sm:flex-row justify-center pointer-events-auto">
            <CustomButton
              onClick={onOrderClick}
              size="lg"
              className="w-[200px] mt-4 font-semibold text-white sm:mt-0 sm:w-auto"
            >
              {isArabic ? 'اطلب الآن' : 'Order Now'}
            </CustomButton>
          </div>
        </div>
      </div>
    </section>
  </div>
  );
};

// ─── Product Card Wrapper ─────────────────────────────────────────────────────

const ProductCardWrapper = ({
  product,
  viewMode,
}: {
  product: ReturnType<typeof convertApiProductToUI>;
  viewMode: 'grid' | 'list';
}) => {
  const localProduct = {
    ...product,
    image: product.images?.featured,
    reviews: product.reviews,
    inStock: product.inStock,
    isNew: product.isNew,
    isSale: product.isSale,
    discount: product.discount,
  };
  return viewMode === 'grid' ? (
    <ShopProductCard product={localProduct} />
  ) : (
    <ProductListItem product={localProduct} />
  );
};

// ─── Shuffle helper ───────────────────────────────────────────────────────────

const shuffleAndSlice = <T,>(arr: T[], count: number): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
};

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function HomePage() {
  useTranslations('Home');
  const params = useParams();
  const locale = params.locale as string;
  const isArabic = locale === 'ar';
  const router = useRouter();

  const { data: apiProducts, isLoading, error } = useAllProducts();
  const hasApiProducts = Array.isArray(apiProducts) && apiProducts.length > 0;
  const rawProducts = hasApiProducts ? apiProducts.map(convertApiProductToUI) : fallbackProducts;

  const productsWithPrice = useMemo(
    () => rawProducts.filter((p) => p.price && String(p.price).trim() !== '' && p.price !== 0),
    [rawProducts],
  );

  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const safeCategories = categoriesError || !categories?.length ? MOCK_CATEGORIES : categories;
  const safeCategoriesError = safeCategories.length ? null : categoriesError;
  const safeCategoriesLoading = categoriesLoading && !safeCategories.length;

  const shuffledProducts1 = useMemo(() => shuffleAndSlice(productsWithPrice, 8), [productsWithPrice]);
  const shuffledProducts2 = useMemo(() => shuffleAndSlice(productsWithPrice, 8), [productsWithPrice]);

  const viewMode: 'grid' | 'list' = 'grid';

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* ── Hero ── */}
      <RevealOnScroll alwaysAnimate>
        <HeroSlider
          isArabic={isArabic}
          locale={locale}
          onOrderClick={() => router.push('/shop')}
        />
      </RevealOnScroll>

      {/* ── Categories ── */}
      <RevealOnScroll delay={0.1}>
        <CategorySection
          categories={safeCategories}
          loading={safeCategoriesLoading}
          error={safeCategoriesError}
        />
      </RevealOnScroll>

      {/* ── Featured Products ── */}
      <div
        className="relative w-full max-w-full overflow-hidden"
        style={{
          backgroundImage: "url('/low-poly-grid-haikei.svg')",
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          minHeight: '600px',
        }}
      >
        <img src="/star-yellow.png" width={50} height={50} alt="" aria-hidden="true"
          className="absolute bottom-5 right-6 w-14 h-14 opacity-80 -rotate-15 z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 py-8">
          <RevealOnScroll delay={0.2}>
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {isArabic ? 'منتجات مميزة' : 'Featured Products'}
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                {isArabic
                  ? 'اكتشف مجموعتنا من أشهى الرولز والحلويات. مخبوزة طازجة يومياً بقرفة Makara® الأصلية!'
                  : 'Discover our freshly baked rolls and pastries. Made daily with legendary Makara® Cinnamon!'}
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={0.5}>
            <div className="p-2 sm:p-4 relative overflow-hidden sm:overflow-visible">
              <img src="/Star_Green.png" width={50} height={50} alt="" aria-hidden="true"
                className="absolute top-[-90px] left-[-40px] w-35 h-35 opacity-70 rotate-45 z-10 pointer-events-none hidden sm:block" />

              {isLoading && <ProductSkeleton />}

              {!isLoading && error && productsWithPrice.length === 0 && (
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-secondary mb-2">خطأ في تحميل المنتجات</h3>
                  <p className="text-gray-600">فشل في تحميل المنتجات. يرجى المحاولة مرة أخرى لاحقاً.</p>
                </div>
              )}

              {!isLoading && !(error && productsWithPrice.length === 0) && (
                <>
                  {/* Mobile: two Swiper rows */}
                  <div className="block sm:hidden space-y-6">
                    <Swiper modules={[Autoplay]} spaceBetween={16} slidesPerView={2}
                      loop={shuffledProducts1.length > 2}
                      autoplay={{ delay: 2500, disableOnInteraction: false }}>
                      {shuffledProducts1.map((product) => (
                        <SwiperSlide key={product.id} className="bg-white rounded-2xl">
                          <ProductCardWrapper product={product} viewMode={viewMode} />
                        </SwiperSlide>
                      ))}
                    </Swiper>
                    <Swiper modules={[Autoplay]} spaceBetween={16} slidesPerView={2}
                      loop={shuffledProducts2.length > 2}
                      autoplay={{ delay: 4000, disableOnInteraction: false }}>
                      {shuffledProducts2.map((product) => (
                        <SwiperSlide key={product.id} className="bg-white rounded-2xl">
                          <ProductCardWrapper product={product} viewMode={viewMode} />
                        </SwiperSlide>
                      ))}
                    </Swiper>
                  </div>

                  {/* Desktop: grid / list */}
                  <div className="hidden sm:block">
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-6">
                        {shuffledProducts1.map((product) => (
                          <ProductCardWrapper key={product.id} product={product} viewMode={viewMode} />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {shuffledProducts1.map((product) => (
                          <ProductCardWrapper key={product.id} product={product} viewMode={viewMode} />
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </RevealOnScroll>
        </div>
      </div>

      {/* ── Wobble Cards ── */}
      <WobbleCardDemo />

      {/* ── Slogan ── */}
      <section className="py-10 bg-gray-50 sm:py-16 lg:py-24 overflow-hidden">
        <RevealOnScroll delay={0.3}>
          <div className="max-w-5xl px-4 mx-auto sm:px-6 lg:px-8">
            <div className="grid items-center grid-cols-1 gap-y-6 md:grid-cols-2 md:gap-x-20">
              <div>
                <h2 className="text-3xl font-bold leading-tight text-black sm:text-4xl lg:text-5xl text-right">
                  {isArabic
                    ? 'احتفل بكل لحظة مع سينابون'
                    : 'Celebrate Every Moment with Cinnabon'}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-gray-600 text-right">
                  {isArabic
                    ? 'من التجمعات العائلية إلى اللحظات الخاصة، سينابون تجعل كل لحظة أحلى. طازج يومياً بقرفة Makara® الأصلية وكريمة الجبن المميزة!'
                    : 'From family gatherings to special moments, Cinnabon makes every moment sweeter. Fresh daily with legendary Makara® Cinnamon and signature cream cheese frosting!'}
                </p>
              </div>

              <div className="relative px-4 sm:px-6 md:px-0">
                <div className="relative w-full max-w-xs mt-4 mb-10 mx-auto md:ml-auto">
                  <img className="mx-auto md:ml-auto rounded-2xl shadow-md" src="/r78 .jpg" alt="سينابون" />
                  <img className="absolute -top-4 -left-6 md:-left-12 z-10 pointer-events-none max-w-[120px] sm:max-w-none"
                    src="https://cdn.rareblocks.xyz/collection/celebration/images/features/1/wavey-lines.svg"
                    alt="" aria-hidden="true" />
                  <div className="absolute -bottom-8 -left-4 sm:-bottom-10 sm:-left-12">
                    <div
                      className="relative overflow-hidden flex items-center justify-center rounded-2xl shadow-lg"
                      style={{
                        backgroundImage: "url('/Star_Green.png')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        height: '150px',
                        width: '160px',
                        maxWidth: '100%',
                      }}
                    >
                      <div className="absolute inset-0 bg-black/30" />
                      <div className="relative px-6 py-8 z-10 flex flex-col items-center justify-center">
                        <span className="block text-2xl font-bold text-white text-center">
                          100%
                        </span>
                        <span className="block mt-1 text-sm leading-tight text-white text-center">
                          {isArabic ? <> طازج ولذيذ<br />كل يوم </> : <> Fresh & Delicious<br />Every Day </>}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* ── Why Cinnabon ── */}
      <section className="py-10 bg-white sm:py-16 lg:py-24">
        <RevealOnScroll delay={0.3}>
          <div className="max-w-5xl px-4 mx-auto sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                {isArabic
                  ? 'أشهى رولز بقرفة Makara® الأصلية وتجربة لا تُنسى'
                  : "The World's Most Famous Cinnamon Roll Experience"}
              </h2>
              <p className="mt-2 text-gray-600">
                {isArabic
                  ? 'سينابون مصر.. اختيارك الأمثل منذ 2003'
                  : 'Cinnabon Egypt.. Your favorite since 2003. Call 16720'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
              <img src="/4sec-star4.png"  alt="كلاسيك رول سينابون"  className="w-full h-40 sm:h-48 object-contain" />
              <img src="/4sec-star42.png" alt="بونبايتس سينابون"    className="w-full h-40 sm:h-48 object-contain" />
              <img src="/4sec-star43.png" alt="مشروبات سينابون"     className="w-full h-40 sm:h-46 object-contain" />
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}