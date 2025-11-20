"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { ArrowArrowLeftLinear, NotificationsNotificationBold, SecurityShieldTickBold, SettingsSetting2Bold, UsersUserBold } from "react-icons-sax";
import { useTheme } from "@/components/theme-provider";

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    // بارگذاری تنظیمات از localStorage
    const savedNotifications = localStorage.getItem("notifications") !== "false";
    setNotifications(savedNotifications);
  }, []);

  const handleThemeChange = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
  };

  const handleNotificationsToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    localStorage.setItem("notifications", String(newValue));
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="px-6 py-4 flex items-center gap-4 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
          <ArrowArrowLeftLinear size={24} className="dark:text-white" />
        </button>
        <h1 className="text-xl font-bold dark:text-white">تنظیمات</h1>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* تم */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <SettingsSetting2Bold size={24} className="text-blue-500" />
            <h2 className="font-bold text-lg dark:text-white">تم</h2>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => handleThemeChange("light")}
              className={`w-full p-4 rounded-2xl border-2 transition-all text-right ${
                theme === "light"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="font-medium dark:text-white">روشن</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">تم روشن برای استفاده در روز</div>
            </button>
            <button
              onClick={() => handleThemeChange("dark")}
              className={`w-full p-4 rounded-2xl border-2 transition-all text-right ${
                theme === "dark"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="font-medium dark:text-white">تاریک</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">تم تاریک برای استفاده در شب</div>
            </button>
          </div>
        </div>

        {/* اعلان‌ها */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <NotificationsNotificationBold size={24} className="text-orange-500" />
              <div>
                <h2 className="font-bold dark:text-white">اعلان‌ها</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">دریافت اعلان‌های جدید</p>
              </div>
            </div>
            <button
              onClick={handleNotificationsToggle}
              className={`w-14 h-8 rounded-full transition-colors ${
                notifications ? "bg-blue-500" : "bg-gray-300 dark:bg-gray-600"
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full transition-transform ${
                  notifications ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* حریم خصوصی */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <SecurityShieldTickBold size={24} className="text-green-500" />
            <h2 className="font-bold text-lg dark:text-white">حریم خصوصی و امنیت</h2>
          </div>
          <div className="space-y-3">
            <button className="w-full p-4 rounded-2xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-right transition-colors">
              <div className="font-medium dark:text-white">تغییر رمز عبور</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">رمز عبور خود را تغییر دهید</div>
            </button>
            <button className="w-full p-4 rounded-2xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-right transition-colors">
              <div className="font-medium dark:text-white">حریم خصوصی</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">مدیریت تنظیمات حریم خصوصی</div>
            </button>
          </div>
        </div>

        {/* خروج */}
        <button
          onClick={handleLogout}
          className="w-full bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-3xl p-6 flex items-center gap-3 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <UsersUserBold size={24} className="text-red-500" />
          <div className="text-right flex-1">
            <h2 className="font-bold text-red-500">خروج از حساب</h2>
            <p className="text-sm text-red-400">از حساب کاربری خود خارج شوید</p>
          </div>
        </button>

        {/* درباره */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-400 pt-4">
          <p>نسخه 1.0.0</p>
          <p className="mt-2">© 2024 Campus Network</p>
        </div>
      </div>
    </div>
  );
}
