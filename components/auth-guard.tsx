"use client";

import { useSession } from "next-auth/react";
import { AuthModal } from "./auth-modal";
import { useState, useEffect } from "react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      setShowAuthModal(true);
    } else if (status === "authenticated") {
      setShowAuthModal(false);
    }
  }, [status]);

  // اگر در حال بارگذاری است، صفحه لودینگ نشون بده
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      {/* مودال احراز هویت که نمیشه بستش */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => {}} // خالی گذاشتیم تا نشه بست
      />
    </>
  );
}
