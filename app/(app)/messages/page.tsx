"use client";

import { SearchSearchNormalLinear, EssetionalAddBold, ArrowArrowUpLinear } from "react-icons-sax";
import Link from "next/link";
import { useState, useMemo } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";

export default function MessagesPage() {
  const { data: conversations } = useSWR('/api/messages', fetcher);
  const { data: connections } = useSWR('/api/connections', fetcher);
  const { data: allUsers } = useSWR('/api/users/suggestions?all=true', fetcher);
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [filter, setFilter] = useState("همه");
  const [searchQuery, setSearchQuery] = useState("");

  // لیست کاربران بر اساس فیلتر و سرچ
  const filteredUsers = useMemo(() => {
    if (!allUsers) return null;
    if (!connections) return null;

    const connectionIds = new Set(connections.map((c: any) => c.connected.id));

    let users = [];

    if (filter === "همه") {
      // همه کاربران
      users = allUsers;
    } else if (filter === "افراد") {
      // فقط افرادی که کانکت شدن
      users = allUsers.filter((user: any) => connectionIds.has(user.id));
    } else if (filter === "سایر") {
      // افرادی که کانکت نشدن
      users = allUsers.filter((user: any) => !connectionIds.has(user.id));
    }

    // اعمال سرچ
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      users = users.filter((user: any) => 
        user.name?.toLowerCase().includes(query) || 
        user.username?.toLowerCase().includes(query)
      );
    }

    return users;
  }, [allUsers, connections, filter, searchQuery]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-32">
      {/* Search Bar - Full Width */}
      <div className="px-6 py-6">
        <div className="relative">
          <SearchSearchNormalLinear size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="جستجو"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onInput={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
            className="w-full bg-gray-50 dark:bg-gray-800 rounded-2xl px-4 py-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-700 border border-gray-200 dark:border-gray-700 dark:text-white"
            lang="fa"
            dir="auto"
            autoComplete="off"
          />
        </div>
      </div>

      {/* Messages List */}
      <div className="px-6 space-y-3">
        {filteredUsers === null ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">در حال بارگذاری...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            {searchQuery ? "کاربری یافت نشد" : filter === "افراد" ? "هنوز ارتباطی ندارید. برای ایجاد ارتباط به صفحه جستجو بروید." : "کاربری وجود ندارد"}
          </div>
        ) : (
          filteredUsers.map((user: any) => {
            const conversation = conversations?.find((c: any) => c.user.id === user.id);
            const isConnected = connections?.some((c: any) => c.connected.id === user.id);
            
            return (
              <Link
                key={user.id}
                href={`/messages/${user.id}`}
                className={`rounded-3xl p-4 flex items-start gap-3 border shadow-sm transition-all hover:shadow-md block ${
                  conversation?.unreadCount > 0
                    ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" 
                    : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 flex-shrink-0 flex items-center justify-center text-white font-bold">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    user.name[0]
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <h3 className="font-bold text-sm dark:text-white">{user.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">@{user.username}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isConnected && (
                        <span className="text-xs text-blue-500">متصل</span>
                      )}
                      {conversation?.unreadCount > 0 && (
                        <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                          {conversation.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                  {conversation && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{conversation.lastMessage.content}</p>
                  )}
                </div>
              </Link>
            );
          })
        )}
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-28 left-0 right-0 flex items-center justify-center gap-4 px-6">
        <button 
          onClick={() => setShowNewMessageModal(true)}
          className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-lg hover:bg-blue-600 transition-colors"
        >
          <EssetionalAddBold size={24} className="text-white" />
        </button>
        
        <div className="relative">
          <button 
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            className="px-6 py-3 bg-black text-white rounded-full text-sm font-medium flex items-center gap-2 shadow-lg hover:bg-gray-800 transition-colors"
          >
            {filter}
            <ArrowArrowUpLinear size={16} className={`transition-transform ${showFilterDropdown ? 'rotate-0' : 'rotate-180'}`} />
          </button>
          
          {showFilterDropdown && (
            <div className="absolute bottom-full mb-2 left-0 right-0 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {["همه", "افراد", "سایر"].map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setFilter(option);
                    setShowFilterDropdown(false);
                  }}
                  className={`w-full px-6 py-3 text-sm text-right hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors dark:text-white ${
                    filter === option ? 'bg-gray-100 dark:bg-gray-700 font-medium' : ''
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Message Modal */}
      {showNewMessageModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 dark:text-white">پیام جدید</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">یک نفر را برای شروع گفتگو انتخاب کنید</p>
            
            <div className="space-y-2">
              {!connections ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">در حال بارگذاری...</div>
              ) : connections.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">هنوز ارتباطی ندارید</div>
              ) : (
                connections.map((conn: any) => (
                  <Link
                    key={conn.id}
                    href={`/messages/${conn.connected.id}`}
                    onClick={() => setShowNewMessageModal(false)}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white font-bold">
                      {conn.connected.name?.[0]}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-sm dark:text-white">{conn.connected.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">@{conn.connected.username}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
            
            <button
              onClick={() => setShowNewMessageModal(false)}
              className="w-full mt-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-full font-medium hover:bg-gray-200 dark:hover:bg-gray-600 dark:text-white"
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
