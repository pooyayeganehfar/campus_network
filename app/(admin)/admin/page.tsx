"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { 
  UsersUserLinear, 
  ContentEditDocumentBold, 
  EmailsMessagesSmsBold,
  SupportLikeQuestionHeartBold 
} from "react-icons-sax";

export default function AdminDashboard() {
  const { data: users } = useSWR('/api/users/suggestions?all=true', fetcher);
  const { data: posts } = useSWR('/api/posts', fetcher);

  const stats = [
    {
      title: "کاربران",
      value: users?.length || 0,
      icon: UsersUserLinear,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      textColor: "text-blue-600 dark:text-blue-400"
    },
    {
      title: "پست‌ها",
      value: posts?.length || 0,
      icon: ContentEditDocumentBold,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      textColor: "text-purple-600 dark:text-purple-400"
    },
    {
      title: "پیام‌ها",
      value: "-",
      icon: EmailsMessagesSmsBold,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50 dark:bg-green-900/20",
      textColor: "text-green-600 dark:text-green-400"
    },
    {
      title: "لایک‌ها",
      value: "-",
      icon: SupportLikeQuestionHeartBold,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50 dark:bg-red-900/20",
      textColor: "text-red-600 dark:text-red-400"
    },
  ];

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold dark:text-white mb-2">داشبورد مدیریت</h1>
        <p className="text-gray-600 dark:text-gray-400">خوش آمدید به پنل مدیریت همسو</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Icon size={24} className="text-white" />
                </div>
              </div>
              <h3 className="text-gray-600 dark:text-gray-400 text-sm mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold dark:text-white">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold dark:text-white mb-4">کاربران جدید</h2>
          <div className="space-y-3">
            {users?.slice(0, 5).map((user: any) => (
              <div key={user.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 flex items-center justify-center text-white font-bold">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    user.name[0]
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-sm dark:text-white">{user.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">@{user.username}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Posts */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold dark:text-white mb-4">پست‌های اخیر</h2>
          <div className="space-y-3">
            {posts?.slice(0, 5).map((post: any) => (
              <div key={post.id} className="p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white text-xs font-bold">
                    {post.user.name[0]}
                  </div>
                  <span className="text-sm font-medium dark:text-white">{post.user.name}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{post.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
