"use client";

import { useState, useRef } from "react";
import { createPost } from "@/lib/api";
import { EssetionalAddBold, VideoAudioImageGalleryBold, VideoAudioImageVideoBold, LocationLocationBold, SettingsMoreBold, EssetionalCloseSquareBold } from "react-icons-sax";

export function CreatePost({ onPostCreated }: { onPostCreated?: () => void }) {
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // کاهش سایز اگه خیلی بزرگه
          const maxSize = 1920;
          if (width > maxSize || height > maxSize) {
            if (width > height) {
              height = (height / width) * maxSize;
              width = maxSize;
            } else {
              width = (width / height) * maxSize;
              height = maxSize;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                resolve(file);
              }
            },
            'image/jpeg',
            0.8 // کیفیت 80%
          );
        };
      };
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImage(true);
    try {
      for (let i = 0; i < Math.min(files.length, 4 - images.length); i++) {
        const file = files[i];
        
        if (!file.type.startsWith('image/')) {
          alert('فقط فایل‌های تصویری مجاز هستند');
          continue;
        }

        // فشرده‌سازی عکس
        const compressedFile = await compressImage(file);

        if (compressedFile.size > 5 * 1024 * 1024) {
          alert('حجم فایل نباید بیشتر از 5 مگابایت باشد');
          continue;
        }

        const formData = new FormData();
        formData.append('file', compressedFile);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setImages(prev => [...prev, data.url]);
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('خطا در آپلود تصویر');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const addHashtag = () => {
    const hashtag = prompt('هشتگ را وارد کنید:');
    if (hashtag) {
      const cleanHashtag = hashtag.replace(/^#/, '');
      setContent(prev => prev + ` #${cleanHashtag}`);
    }
  };

  const addLocation = () => {
    const loc = prompt('موقعیت مکانی را وارد کنید:');
    if (loc) {
      setLocation(loc);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && images.length === 0) return;

    setIsLoading(true);
    try {
      let finalContent = content;
      if (location) {
        finalContent += `\n📍 ${location}`;
      }
      if (images.length > 0) {
        finalContent += '\n\n' + images.map(img => `![image](${img})`).join('\n');
      }
      
      await createPost(finalContent);
      setContent("");
      setImages([]);
      setLocation("");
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

          {/* نمایش تصاویر آپلود شده */}
          {images.length > 0 && (
            <div className="mb-4 grid grid-cols-2 gap-2">
              {images.map((img, index) => (
                <div key={index} className="relative">
                  <img src={img} alt="" className="w-full h-32 object-cover rounded-xl" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center"
                  >
                    <EssetionalCloseSquareBold size={14} className="text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* نمایش موقعیت */}
          {location && (
            <div className="mb-4 flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <LocationLocationBold size={16} className="text-red-500" />
              <span className="text-sm dark:text-white">{location}</span>
              <button
                type="button"
                onClick={() => setLocation("")}
                className="mr-auto"
              >
                <EssetionalCloseSquareBold size={14} className="text-gray-400" />
              </button>
            </div>
          )}

          {/* آپشن‌های پست */}
          <div className="mb-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
            
            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingImage || images.length >= 4}
              >
                <VideoAudioImageGalleryBold size={18} className="text-blue-500" />
                <span className="text-sm dark:text-white">
                  {isUploadingImage ? "در حال آپلود..." : "تصویر"}
                </span>
              </button>
              
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                onClick={addLocation}
              >
                <LocationLocationBold size={18} className="text-red-500" />
                <span className="text-sm dark:text-white">موقعیت</span>
              </button>
              
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                onClick={addHashtag}
              >
                <SettingsMoreBold size={18} className="text-green-500" />
                <span className="text-sm dark:text-white">هشتگ</span>
              </button>
            </div>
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
              disabled={isLoading || (!content.trim() && images.length === 0)}
            >
              {isLoading ? "در حال ارسال..." : "انتشار"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
