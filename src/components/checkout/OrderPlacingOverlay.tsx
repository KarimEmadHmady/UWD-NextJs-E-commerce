"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

interface OrderPlacingOverlayProps {
  isArabic?: boolean;
}

export default function OrderPlacingOverlay({ isArabic = false }: OrderPlacingOverlayProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  if (!mounted) return null;

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? "جاري تأكيد الطلب" : "Placing your order"}
      className="fixed inset-0 top-0 left-0 right-0 bottom-0 w-screen h-screen min-h-[100vh] min-h-[100dvh] z-[99999] flex items-center justify-center p-4 bg-[#121f48]/70 backdrop-blur-md transition-all duration-300"
      style={{ margin: 0 }}
    >
      <div className="relative m-auto w-full max-w-sm sm:max-w-md bg-white/95 backdrop-blur-xl rounded-3xl p-8 sm:p-10 shadow-[0_25px_60px_rgba(18,31,72,0.35)] border border-[#66c7c7]/30 text-center overflow-hidden flex flex-col items-center">
        
        {/* Ambient decorative glowing blobs */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#66c7c7]/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-[#121f48]/10 rounded-full blur-2xl pointer-events-none" />

        {/* Central Branded Spinning Animation with Logo */}
        <div className="relative mb-6 flex items-center justify-center w-28 h-28">
          {/* Subtle outer ping aura */}
          <div className="absolute inset-0 rounded-full bg-[#66c7c7]/25 animate-ping opacity-30" />

          {/* Dual-color spinning border */}
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#66c7c7] border-r-[#121f48] animate-spin" />

          {/* Inner subtle dotted track */}
          <div
            className="absolute inset-2 rounded-full border-2 border-dotted border-[#66c7c7]/40 animate-spin"
            style={{ animationDuration: "10s" }}
          />

          {/* Logo container circle */}
          <div className="relative w-20 h-20 rounded-full bg-white shadow-md flex items-center justify-center p-3 border border-gray-100">
            <Image
              src="/logo.png"
              alt="Roxy Shawerma"
              width={64}
              height={64}
              className="w-full h-full object-contain animate-pulse"
              priority
            />
          </div>
        </div>

        {/* Main Title */}
        <h3 className="text-xl sm:text-2xl font-bold text-[#121f48] tracking-tight">
          {isArabic ? "جاري تجهيز وتأكيد طلبك..." : "Placing Your Order..."}
        </h3>

        {/* Descriptive subtitle */}
        <p className="text-sm text-gray-500 mt-2.5 max-w-xs leading-relaxed">
          {isArabic
            ? "لحظات قليلة وسنقوم بمراجعة بياناتك وإرسال طلبك للمطعم مباشرة"
            : "Please wait a moment while we finalize your order and send it to the kitchen"}
        </p>

        {/* Animated bouncing dots indicator */}
        <div className="flex items-center gap-2 mt-5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#66c7c7] animate-bounce [animation-delay:-0.3s]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#121f48] animate-bounce [animation-delay:-0.15s]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#66c7c7] animate-bounce" />
        </div>

        {/* Trust & Security Badge */}
        <div className="mt-6 flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#66c7c7]/10 text-[#121f48] border border-[#66c7c7]/25 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-[#66c7c7] shrink-0" />
          <span>
            {isArabic ? "طلبك آمن ويتم معالجته فوراً" : "100% Safe & Secure Transaction"}
          </span>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
