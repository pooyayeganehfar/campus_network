"use client";

import { useEffect, useState } from "react";

export function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    // ثبت Service Worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("Service Worker registered:", registration);
        })
        .catch((error) => {
          console.error("Service Worker registration failed:", error);
        });
    }

    // گوش دادن به رویداد نصب PWA
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === "accepted") {
      console.log("User accepted the install prompt");
    }
    
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  if (!showInstallPrompt) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 z-50 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-3">
        <img src="/icon1.png" alt="همسو" className="w-12 h-12 rounded-xl" />
        <div className="flex-1">
          <h3 className="font-bold text-sm dark:text-white">نصب اپلیکیشن همسو</h3>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            برای دسترسی سریع‌تر نصب کنید
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowInstallPrompt(false)}
            className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400"
          >
            بعداً
          </button>
          <button
            onClick={handleInstallClick}
            className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-full text-sm font-medium"
          >
            نصب
          </button>
        </div>
      </div>
    </div>
  );
}
