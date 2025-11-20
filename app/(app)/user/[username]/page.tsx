"use client";

import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { ArrowArrowLeftLinear, EmailsMessagesSmsLinear, UsersUserAddLinear, EssetionalMinusBold } from "react-icons-sax";
import { PostCard } from "@/components/post-card";
import { useState } from "react";

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const username = params.username as string;
  
  const { data: user, mutate: mutateUser } = useSWR(
    username ? `/api/users/username/${username}` : null,
    fetcher
  );
  
  const { data: posts } = useSWR(
    user ? `/api/posts?userId=${user.id}` : null,
    fetcher
  );

  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const currentUserId = (session?.user as any)?.id;
  const isOwnProfile = currentUserId === user?.id;

  const handleConnect = async () => {
    if (!currentUserId || isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedId: user.id }),
      });

      if (response.ok) {
        setIsFollowing(true);
        mutateUser();
      }
    } catch (error) {
      console.error('Error connecting user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!currentUserId || isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/connections?connectedId=${user.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setIsFollowing(false);
        mutateUser();
      }
    } catch (error) {
      console.error('Error disconnecting user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMessage = () => {
    router.push(`/messages/${user.id}`);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header */}
      <div className="px-6 py-4 flex items-center gap-4 border-b border-gray-100">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowArrowLeftLinear size={24} />
        </button>
        <div>
          <h1 className="text-xl font-bold">{user.name}</h1>
          <p className="text-sm text-gray-500">@{user.username}</p>
        </div>
      </div>

      {/* Profile Info */}
      <div className="px-6 py-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-3xl font-bold">
            {user.name?.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-1">{user.name}</h2>
            <p className="text-gray-600 mb-3">@{user.username}</p>
            <div className="flex gap-4 text-sm">
              <div>
                <span className="font-bold">{user._count?.posts || 0}</span>
                <span className="text-gray-600"> پست</span>
              </div>
              <div>
                <span className="font-bold">{user._count?.connectedBy || 0}</span>
                <span className="text-gray-600"> ارتباط</span>
              </div>
              <div>
                <span className="font-bold">{user._count?.connections || 0}</span>
                <span className="text-gray-600"> متصل</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {!isOwnProfile && (
          <div className="flex gap-3">
            {isFollowing ? (
              <button
                onClick={handleDisconnect}
                disabled={isLoading}
                className="flex-1 py-3 bg-gray-100 text-gray-800 rounded-full font-medium hover:bg-gray-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <EssetionalMinusBold size={20} />
                قطع ارتباط
              </button>
            ) : (
              <button
                onClick={handleConnect}
                disabled={isLoading}
                className="flex-1 py-3 bg-black text-white rounded-full font-medium hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <UsersUserAddLinear size={20} />
                درخواست ارتباط
              </button>
            )}
            <button
              onClick={handleMessage}
              className="flex-1 py-3 bg-blue-500 text-white rounded-full font-medium hover:bg-blue-600 flex items-center justify-center gap-2"
            >
              <EmailsMessagesSmsLinear size={20} />
              پیام
            </button>
          </div>
        )}
      </div>

      {/* Posts */}
      <div className="border-t border-gray-100 pt-4">
        <h3 className="px-6 text-lg font-bold mb-4">پست‌ها</h3>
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
                currentUserId={currentUserId}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
