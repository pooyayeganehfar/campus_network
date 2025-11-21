"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { ArrowArrowLeftLinear, VideoAudioImageGalleryBold } from "react-icons-sax";
import { Toast } from "@/components/toast";

export default function EditProfilePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { data: user, mutate } = useSWR(session ? '/api/users/me' : null, fetcher);
  
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    avatar: "",
    university: "",
    major: "",
    year: "",
    location: "",
    interests: [] as string[],
  });
  
  const [newInterest, setNewInterest] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info"; isOpen: boolean }>({
    message: "",
    type: "info",
    isOpen: false,
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        bio: user.bio || "",
        avatar: user.avatar || "",
        university: user.university || "",
        major: user.major || "",
        year: user.year || "",
        location: user.location || "",
        interests: user.interests || [],
      });
      setAvatarPreview(user.avatar || "");
      setAvatarPreview(user.avatar || "");
    }
  }, [user]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // بررسی نوع فایل
    if (!file.type.startsWith('image/')) {
      setToast({ message: "لطفاً یک فایل تصویری انتخاب کنید", type: "error", isOpen: true });
      return;
    }

    // بررسی حجم (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setToast({ message: "حجم فایل نباید بیشتر از 5 مگابایت باشد", type: "error", isOpen: true });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload/avatar', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Upload failed:', errorData);
        throw new Error(errorData.error || 'خطا در آپلود');
      }

      const data = await response.json();
      setFormData(prev => ({ ...prev, avatar: data.avatarUrl }));
      setAvatarPreview(data.avatarUrl);
      await mutate(); // رفرش کردن user data
      setToast({ message: "عکس با موفقیت آپلود شد", type: "success", isOpen: true });
    } catch (error) {
      console.error('Upload error:', error);
      setToast({ message: (error as Error).message || "خطا در آپلود عکس", type: "error", isOpen: true });
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddInterest = () => {
    if (newInterest.trim() && !formData.interests.includes(newInterest.trim())) {
      setFormData({
        ...formData,
        interests: [...formData.interests, newInterest.trim()],
      });
      setNewInterest("");
    }
  };

  const handleRemoveInterest = (interest: string) => {
    setFormData({
      ...formData,
      interests: formData.interests.filter((i) => i !== interest),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('خطا در ذخیره اطلاعات');
      }

      await mutate();
      router.push('/profile');
    } catch (error) {
      setError('خطا در ذخیره اطلاعات');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="px-6 py-4 flex items-center gap-4 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
          <ArrowArrowLeftLinear size={24} className="dark:text-white" />
        </button>
        <h1 className="text-xl font-bold dark:text-white">ویرایش پروفایل</h1>
      </div>

      <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* عکس پروفایل */}
        <div>
          <label className="block text-sm font-medium mb-3 dark:text-white">عکس پروفایل</label>
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user?.name?.[0] || "?"
              )}
            </div>
            <div className="flex-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-6 py-3 bg-blue-500 text-white rounded-full font-medium hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
              >
                <VideoAudioImageGalleryBold size={20} />
                {isUploading ? "در حال آپلود..." : "انتخاب عکس"}
              </button>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                حداکثر 5 مگابایت - فرمت: JPG, PNG, WEBP
              </p>
            </div>
          </div>
        </div>

        {/* نام */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-white">نام</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            onInput={(e) => setFormData({ ...formData, name: (e.target as HTMLInputElement).value })}
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
            placeholder="نام شما"
            required
            lang="fa"
            dir="auto"
            autoComplete="off"
          />
        </div>

        {/* بیوگرافی */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-white">بیوگرافی</label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            onInput={(e) => setFormData({ ...formData, bio: (e.target as HTMLTextAreaElement).value })}
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px] bg-white dark:bg-gray-800 dark:text-white"
            placeholder="درباره خودتان بنویسید... 😊"
            lang="fa"
            dir="auto"
            autoComplete="off"
          />
        </div>

        {/* دانشگاه */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-white">دانشگاه</label>
          <input
            type="text"
            value={formData.university}
            onChange={(e) => setFormData({ ...formData, university: e.target.value })}
            onInput={(e) => setFormData({ ...formData, university: (e.target as HTMLInputElement).value })}
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
            placeholder="نام دانشگاه"
            lang="fa"
            dir="auto"
            autoComplete="off"
          />
        </div>

        {/* رشته تحصیلی */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-white">رشته تحصیلی</label>
          <input
            type="text"
            value={formData.major}
            onChange={(e) => setFormData({ ...formData, major: e.target.value })}
            onInput={(e) => setFormData({ ...formData, major: (e.target as HTMLInputElement).value })}
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
            placeholder="مثلاً: مهندسی کامپیوتر"
            lang="fa"
            dir="auto"
            autoComplete="off"
          />
        </div>

        {/* سال تحصیلی */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-white">سال تحصیلی</label>
          <select
            value={formData.year}
            onChange={(e) => setFormData({ ...formData, year: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
          >
            <option value="">انتخاب کنید</option>
            <option value="سال اول">سال اول</option>
            <option value="سال دوم">سال دوم</option>
            <option value="سال سوم">سال سوم</option>
            <option value="سال چهارم">سال چهارم</option>
            <option value="کارشناسی ارشد">کارشناسی ارشد</option>
            <option value="دکتری">دکتری</option>
          </select>
        </div>

        {/* موقعیت */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-white">موقعیت</label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            onInput={(e) => setFormData({ ...formData, location: (e.target as HTMLInputElement).value })}
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
            placeholder="شهر، کشور"
            lang="fa"
            dir="auto"
            autoComplete="off"
          />
        </div>

        {/* علاقه‌مندی‌ها */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-white">علاقه‌مندی‌ها</label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onInput={(e) => setNewInterest((e.target as HTMLInputElement).value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterest())}
              className="flex-1 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
              placeholder="مثلاً: برنامه‌نویسی، طراحی، ورزش"
              lang="fa"
              dir="auto"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={handleAddInterest}
              className="px-6 py-3 bg-black dark:bg-gray-700 text-white rounded-2xl font-medium hover:bg-gray-800 dark:hover:bg-gray-600"
            >
              افزودن
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.interests.map((interest) => (
              <span
                key={interest}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full text-sm flex items-center gap-2 dark:text-white"
              >
                {interest}
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(interest)}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* دکمه ذخیره */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 bg-black dark:bg-gray-700 text-white rounded-full font-medium hover:bg-gray-800 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </button>
      </form>

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        isOpen={toast.isOpen}
        onClose={() => setToast({ ...toast, isOpen: false })}
      />
    </div>
  );
}
