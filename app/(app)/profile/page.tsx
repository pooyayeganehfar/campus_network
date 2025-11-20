"use client";

import { SettingsSetting2Linear, SchoolLearningBookBold, LocationLocationBold, BuildingBuildingBold, TimeCalendar1Bold, UsersUserAddBold } from "react-icons-sax";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { PostCard } from "@/components/post-card";
import { useState } from "react";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { data: user } = useSWR(session ? '/api/users/me' : null, fetcher);
  const { data: posts, mutate } = useSWR(
    user ? `/api/posts?userId=${user.id}` : null,
    fetcher
  );
  const { data: activities } = useSWR(
    user ? `/api/users/me/activities` : null,
    fetcher
  );
  const { data: requests } = useSWR('/api/connection-requests', fetcher);
  const [activeTab, setActiveTab] = useState<"posts" | "info">("posts");
  
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-32">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-6">
        <h1 className="text-2xl font-bold dark:text-white">پروفایل</h1>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => router.push('/connection-requests')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 relative"
          >
            <UsersUserAddBold size={24} className="dark:text-white" />
            {requests && requests.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {requests.length}
              </span>
            )}
          </button>
          <button 
            onClick={() => router.push('/profile/settings')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <SettingsSetting2Linear size={24} className="dark:text-white" />
          </button>
        </div>
      </div>

      <div className="px-6">
        {/* Profile Info */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center text-white text-3xl font-bold">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              user?.name?.[0] || "?"
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-1 dark:text-white">{user?.name || "کاربر"}</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
              {user?.major || "رشته تحصیلی"} {user?.year && `• ${user.year}`}
            </p>
            <button 
              onClick={() => router.push('/profile/edit')}
              className="px-6 py-2 bg-black dark:bg-gray-700 text-white rounded-full text-sm font-medium hover:bg-gray-800 dark:hover:bg-gray-600"
            >
              ویرایش پروفایل
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mb-6 justify-center max-w-sm mx-auto">
          <button
            onClick={() => router.push(`/user/${user?.username}/connections`)}
            className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-center"
          >
            <div className="text-2xl font-bold mb-1 dark:text-white">{user?._count?.connections || 0}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">ارتباط</div>
          </button>
          <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold mb-1 dark:text-white">{user?._count?.posts || 0}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">پست</div>
          </div>
          <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold mb-1 dark:text-white">{user?._count?.likes || 0}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">لایک</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab("posts")}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === "posts"
                ? "text-black dark:text-white border-b-2 border-black dark:border-white"
                : "text-gray-500 dark:text-gray-400"
            }`}
          >
            پست‌ها
          </button>
          <button
            onClick={() => setActiveTab("info")}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === "info"
                ? "text-black dark:text-white border-b-2 border-black dark:border-white"
                : "text-gray-500 dark:text-gray-400"
            }`}
          >
            اطلاعات
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "posts" ? (
          /* Posts Tab */
          <div className="space-y-4 max-w-xl mx-auto">
            {!posts ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">در حال بارگذاری...</div>
            ) : posts.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">هنوز پستی ندارید</div>
            ) : (
              posts.map((post: any) => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  currentUserId={user?.id}
                  onPostDeleted={() => mutate()}
                  onPostUpdated={() => mutate()}
                />
              ))
            )}
          </div>
        ) : (
          /* Info Tab */
          <div className="space-y-6 max-w-xl mx-auto">
            {/* About */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700 mb-6">
          <h3 className="font-bold text-lg mb-4 dark:text-white">درباره</h3>
          <div className="space-y-3">
            {user?.university && (
              <div className="flex items-center gap-3">
                <BuildingBuildingBold size={20} className="text-gray-600 dark:text-gray-400" />
                <span className="text-sm dark:text-gray-300">{user.university}</span>
              </div>
            )}
            {user?.major && (
              <div className="flex items-center gap-3">
                <SchoolLearningBookBold size={20} className="text-gray-600 dark:text-gray-400" />
                <span className="text-sm dark:text-gray-300">{user.major}</span>
              </div>
            )}
            {user?.location && (
              <div className="flex items-center gap-3">
                <LocationLocationBold size={20} className="text-gray-600 dark:text-gray-400" />
                <span className="text-sm dark:text-gray-300">{user.location}</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              <TimeCalendar1Bold size={20} className="text-gray-600 dark:text-gray-400" />
              <span className="text-sm dark:text-gray-300">
                عضویت از {user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString('fa-IR') : ''}
              </span>
            </div>
          </div>
        </div>

            {/* Bio */}
            {user?.bio && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="font-bold text-lg mb-3 dark:text-white">بیوگرافی</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{user.bio}</p>
              </div>
            )}

            {/* Interests */}
            {user?.interests && user.interests.length > 0 && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="font-bold text-lg mb-3 dark:text-white">علاقه‌مندی‌ها</h3>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((interest: string) => (
                    <span key={interest} className="px-4 py-2 bg-white dark:bg-gray-700 rounded-full text-sm border border-gray-200 dark:border-gray-600 dark:text-white">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-lg mb-4 dark:text-white">فعالیت‌های اخیر</h3>
              <div className="space-y-3">
                {!activities ? (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">در حال بارگذاری...</div>
                ) : activities.length === 0 ? (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">فعالیتی وجود ندارد</div>
                ) : (
                  activities.map((activity: any) => (
                    <div key={activity.id} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-700 rounded-2xl border border-gray-200 dark:border-gray-600">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white font-bold">
                        {activity.user?.name?.[0] || "?"}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="text-gray-600 dark:text-gray-400">{activity.type}</span>{" "}
                          <span className="font-semibold dark:text-white">{activity.content}</span>
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(activity.createdAt).toLocaleDateString('fa-IR')}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
