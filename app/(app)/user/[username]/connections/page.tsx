"use client";

import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { ArrowArrowLeftLinear, SearchSearchNormalLinear, EssetionalMinusBold } from "react-icons-sax";
import Link from "next/link";
import { useState } from "react";

export default function UserConnectionsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const username = params.username as string;
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: user } = useSWR(
    username ? `/api/users/username/${username}` : null,
    fetcher
  );
  
  const { data: connections, mutate } = useSWR(
    user ? `/api/users/${user.id}/connections` : null,
    fetcher
  );

  const currentUserId = (session?.user as any)?.id;

  const handleDisconnect = async (connectedId: string) => {
    if (!currentUserId) return;
    
    try {
      const response = await fetch(`/api/connections?connectedId=${connectedId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        mutate();
      }
    } catch (error) {
      console.error('Error disconnecting user:', error);
    }
  };

  const filteredConnections = connections?.filter((conn: any) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      conn.connected.name?.toLowerCase().includes(query) ||
      conn.connected.username?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="px-6 py-4 flex items-center gap-4 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
          <ArrowArrowLeftLinear size={24} className="dark:text-white" />
        </button>
        <div>
          <h1 className="text-xl font-bold dark:text-white">ارتباطات</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{user?.name}</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-6 py-4">
        <div className="relative">
          <SearchSearchNormalLinear size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="جستجو در ارتباطات..."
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

      {/* Connections List */}
      <div className="px-6 space-y-3">
        {!filteredConnections ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">در حال بارگذاری...</div>
        ) : filteredConnections.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            {searchQuery ? "کاربری یافت نشد" : "هنوز ارتباطی وجود ندارد"}
          </div>
        ) : (
          filteredConnections.map((conn: any) => (
            <div
              key={conn.id}
              className="rounded-3xl p-4 flex items-center gap-3 border bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm"
            >
              <Link href={`/user/${conn.connected.username}`} className="flex items-center gap-3 flex-1">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex-shrink-0 flex items-center justify-center text-white font-bold">
                  {conn.connected.avatar ? (
                    <img src={conn.connected.avatar} alt={conn.connected.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    conn.connected.name[0]
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm dark:text-white">{conn.connected.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">@{conn.connected.username}</p>
                </div>
              </Link>
              
              {/* Show disconnect button only for current user's own connections */}
              {currentUserId === user?.id && (
                <button
                  onClick={() => handleDisconnect(conn.connected.id)}
                  className="px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-full text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/30 flex items-center gap-1"
                >
                  <EssetionalMinusBold size={16} />
                  قطع ارتباط
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
