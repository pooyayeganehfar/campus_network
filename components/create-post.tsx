"use client";

import { useState } from "react";
import { createPost } from "@/lib/api";
import { EssetionalAddBold, VideoAudioImageGalleryBold, VideoAudioImageVideoBold, LocationLocationBold, SettingsMoreBold } from "react-icons-sax";

export function CreatePost({ onPostCreated }: { onPostCreated?: () => void }) {
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsLoading(true);
    try {
      await createPost(content);
      setContent("");
      setIsOpen(false);
      onPostCreated?.();
    } catch (error) {
      console.error(error);
      alert("خطا در ساخت پست");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-28 left-6 w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center shadow-lg hover:bg-blue-600 transition-colors z-50"
      >
        <EssetionalAddBold size={24} className="text-white" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 dark:text-white">پست جدید</h2>
        <form onSubmit={handleSubmit}>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onInput={(e) => setContent((e.target as HTMLTextAreaElement).value)}
            placeholder="چه چیزی در ذهن دارید؟ 💭"
            className="w-full h-32 p-4 border border-gray-200 dark:border-gray-700 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4 bg-white dark:bg-gray-900 dark:text-white"
            disabled={isLoading}
            lang="fa"
            dir="auto"
            autoComplete="off"
          />

          {/* آپشن‌های پست */}
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setShowOptions(!showOptions)}
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 mb-3 flex items-center gap-2"
            >
              <EssetionalAddBold size={16} />
              افزودن به پست
            </button>
            
            {showOptions && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                <button
                  type="button"
                  className="flex items-center gap-2 p-3 border border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors"
                  onClick={() => alert('قابلیت آپلود تصویر به زودی...')}
                >
                  <VideoAudioImageGalleryBold size={20} className="text-blue-500" />
                  <span className="text-sm">تصویر</span>
                </button>
                
                <button
                  type="button"
                  className="flex items-center gap-2 p-3 border border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors"
                  onClick={() => alert('قابلیت آپلود ویدیو به زودی...')}
                >
                  <VideoAudioImageVideoBold size={20} className="text-purple-500" />
                  <span className="text-sm">ویدیو</span>
                </button>
                
                <button
                  type="button"
                  className="flex items-center gap-2 p-3 border border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors"
                  onClick={() => alert('قابلیت افزودن موقعیت به زودی...')}
                >
                  <LocationLocationBold size={20} className="text-red-500" />
                  <span className="text-sm">موقعیت</span>
                </button>
                
                <button
                  type="button"
                  className="flex items-center gap-2 p-3 border border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors"
                  onClick={() => {
                    const hashtag = prompt('هشتگ را وارد کنید:');
                    if (hashtag) {
                      setContent(content + ` #${hashtag.replace('#', '')}`);
                    }
                  }}
                >
                  <SettingsMoreBold size={20} className="text-green-500" />
                  <span className="text-sm">هشتگ</span>
                </button>
              </div>
            )}
          </div>

          {/* دکمه‌های عملیات */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 rounded-full font-medium hover:bg-gray-200 dark:hover:bg-gray-600 dark:text-white"
              disabled={isLoading}
            >
              انصراف
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-black dark:bg-gray-600 text-white rounded-full font-medium hover:bg-gray-800 dark:hover:bg-gray-500 disabled:opacity-50"
              disabled={isLoading || !content.trim()}
            >
              {isLoading ? "در حال ارسال..." : "انتشار"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
