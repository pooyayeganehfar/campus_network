"use client";

import { SearchSearchNormalLinear, UsersUserLinear } from "react-icons-sax";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { PostCard } from "@/components/post-card";
import { CreatePost } from "@/components/create-post";

export default function SearchPage() {
  const { data: session } = useSession();
  const { data: posts, mutate } = useSWR('/api/posts', fetcher);
  const { data: suggestions } = useSWR('/api/users/suggestions', fetcher);
  const { data: connections } = useSWR('/api/connections', fetcher);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-32">
      {/* Search Bar */}
      <div className="px-6 py-6 sticky top-0 bg-white dark:bg-gray-900 z-10 border-b border-gray-100 dark:border-gray-800">
        <div className="relative">
          <SearchSearchNormalLinear size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="جستجوی پست‌ها، افراد، موضوعات..."
            className="w-full bg-gray-50 dark:bg-gray-800 rounded-2xl px-4 py-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-700 border border-gray-200 dark:border-gray-700 dark:text-white"
            lang="fa"
            dir="auto"
            autoComplete="off"
          />
        </div>
      </div>

      {/* ارتباطات من */}
      {connections && connections.length > 0 && (
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-bold mb-3 text-gray-700">ارتباطات من</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {connections.map((conn: any) => (
              <a
                key={conn.id}
                href={`/user/${conn.connected.username}`}
                className="flex flex-col items-center gap-2 min-w-[70px] hover:opacity-80 transition-opacity"
              >
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white text-lg font-bold">
                    {conn.connected.name?.charAt(0)}
                  </div>
                  {/* وضعیت آنلاین */}
                  <div className={`absolute bottom-0 left-0 w-4 h-4 rounded-full border-2 border-white ${
                    conn.connected.isOnline ? 'bg-green-500' : 'bg-gray-400'
                  }`}></div>
                </div>
                <p className="text-xs font-medium text-center truncate w-full">{conn.connected.name}</p>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Categories */}
      <div className="px-6 py-4 overflow-x-auto">
        <div className="flex gap-2">
          {["همه", "دنبال‌شده‌ها", "ترند", "طراحی", "تکنولوژی", "هنر"].map((cat, i) => (
            <button
              key={cat}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                i === 0 
                  ? "bg-black text-white" 
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Feed */}
      <div className="px-6 space-y-4">
        {!posts ? (
          <div className="text-center py-8 text-gray-500">در حال بارگذاری...</div>
        ) : posts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">هنوز پستی وجود ندارد</div>
        ) : (
          posts.map((post: any) => (
            <PostCard 
              key={post.id} 
              post={post} 
              currentUserId={(session?.user as any)?.id}
              onPostDeleted={() => mutate()}
              onPostUpdated={() => mutate()}
            />
          ))
        )}
      </div>

      {/* Create Post Button */}
      {session && <CreatePost onPostCreated={() => mutate()} />}

      {/* Suggestions */}
      {suggestions && suggestions.length > 0 && (
        <div className="px-6 py-6">
          <h2 className="text-lg font-bold mb-4">پیشنهاد برای شما</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {suggestions.map((user: any) => (
              <a
                key={user.id}
                href={`/user/${user.username}`}
                className="flex flex-col items-center gap-2 min-w-[80px] hover:opacity-80 transition-opacity"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 flex items-center justify-center text-white text-xl font-bold">
                    {user.name?.charAt(0)}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center">
                    <UsersUserLinear size={14} className="text-white" />
                  </div>
                </div>
                <p className="text-xs font-medium text-center truncate w-full">{user.name}</p>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
