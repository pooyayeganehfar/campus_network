"use client";

import { SettingsSetting2Linear, SchoolLearningBookBold, LocationLocationBold, BuildingBuildingBold, TimeCalendar1Bold } from "react-icons-sax";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { PostCard } from "@/components/post-card";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { data: user } = useSWR(session ? '/api/users/me' : null, fetcher);
  const { data: posts } = useSWR(
    user ? `/api/posts?userId=${user.id}` : null,
    fetcher
  );
  const { data: activities } = useSWR(
    user ? `/api/users/me/activities` : null,
    fetcher
  );
  return (
    <div className="min-h-screen bg-white pb-32">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-6">
        <h1 className="text-2xl font-bold">پروفایل</h1>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100">
          <SettingsSetting2Linear size={24} />
        </button>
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
            <h2 className="text-xl font-bold mb-1">{user?.name || "کاربر"}</h2>
            <p className="text-gray-600 text-sm mb-3">
              {user?.major || "رشته تحصیلی"} {user?.year && `• ${user.year}`}
            </p>
            <button 
              onClick={() => router.push('/profile/edit')}
              className="px-6 py-2 bg-black text-white rounded-full text-sm font-medium hover:bg-gray-800"
            >
              ویرایش پروفایل
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 bg-gray-50 rounded-2xl p-4 border border-gray-200">
            <div className="text-2xl font-bold mb-1">{user?._count?.connections || 0}</div>
            <div className="text-xs text-gray-600">ارتباط</div>
          </div>
          <div className="flex-1 bg-gray-50 rounded-2xl p-4 border border-gray-200">
            <div className="text-2xl font-bold mb-1">{user?._count?.posts || 0}</div>
            <div className="text-xs text-gray-600">پست</div>
          </div>
          <div className="flex-1 bg-gray-50 rounded-2xl p-4 border border-gray-200">
            <div className="text-2xl font-bold mb-1">{user?._count?.likes || 0}</div>
            <div className="text-xs text-gray-600">لایک</div>
          </div>
        </div>

        {/* About */}
        <div className="bg-gray-50 rounded-3xl p-6 border border-gray-200 mb-6">
          <h3 className="font-bold text-lg mb-4">درباره</h3>
          <div className="space-y-3">
            {user?.university && (
              <div className="flex items-center gap-3">
                <BuildingBuildingBold size={20} className="text-gray-600" />
                <span className="text-sm">{user.university}</span>
              </div>
            )}
            {user?.major && (
              <div className="flex items-center gap-3">
                <SchoolLearningBookBold size={20} className="text-gray-600" />
                <span className="text-sm">{user.major}</span>
              </div>
            )}
            {user?.location && (
              <div className="flex items-center gap-3">
                <LocationLocationBold size={20} className="text-gray-600" />
                <span className="text-sm">{user.location}</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              <TimeCalendar1Bold size={20} className="text-gray-600" />
              <span className="text-sm">
                عضویت از {user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString('fa-IR') : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {user?.bio && (
          <div className="bg-gray-50 rounded-3xl p-6 border border-gray-200 mb-6">
            <h3 className="font-bold text-lg mb-3">بیوگرافی</h3>
            <p className="text-sm text-gray-700 leading-relaxed">{user.bio}</p>
          </div>
        )}

        {/* Interests */}
        {user?.interests && user.interests.length > 0 && (
          <div className="bg-gray-50 rounded-3xl p-6 border border-gray-200 mb-6">
            <h3 className="font-bold text-lg mb-3">علاقه‌مندی‌ها</h3>
            <div className="flex flex-wrap gap-2">
              {user.interests.map((interest: string) => (
                <span key={interest} className="px-4 py-2 bg-white rounded-full text-sm border border-gray-200">
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* پست‌ها */}
        <div className="mb-6">
          <h3 className="font-bold text-lg mb-4">پست‌های من</h3>
          <div className="space-y-4">
            {!posts ? (
              <div className="text-center py-8 text-gray-500">در حال بارگذاری...</div>
            ) : posts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">هنوز پستی ندارید</div>
            ) : (
              posts.map((post: any) => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  currentUserId={user?.id}
                />
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gray-50 rounded-3xl p-6 border border-gray-200">
          <h3 className="font-bold text-lg mb-4">فعالیت‌های اخیر</h3>
          <div className="space-y-3">
            {!activities ? (
              <div className="text-center py-4 text-gray-500 text-sm">در حال بارگذاری...</div>
            ) : activities.length === 0 ? (
              <div className="text-center py-4 text-gray-500 text-sm">فعالیتی وجود ندارد</div>
            ) : (
              activities.map((activity: any) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-200">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white font-bold">
                    {activity.user?.name?.[0] || "?"}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="text-gray-600">{activity.type}</span>{" "}
                      <span className="font-semibold">{activity.content}</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(activity.createdAt).toLocaleDateString('fa-IR')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
