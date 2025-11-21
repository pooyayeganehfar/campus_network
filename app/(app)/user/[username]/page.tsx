"use client";

import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { ArrowArrowLeftLinear, EmailsMessagesSmsLinear, UsersUserAddBold, EssetionalMinusBold, SchoolLearningBookBold, LocationLocationBold, BuildingBuildingBold, TimeCalendar1Bold } from "react-icons-sax";
import { PostCard } from "@/components/post-card";
import { Toast } from "@/components/toast";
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
  
  const { data: posts, mutate } = useSWR(
    user ? `/api/posts?userId=${user.id}` : null,
    fetcher
  );

  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"posts" | "info">("posts");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info"; isOpen: boolean }>({
    message: "",
    type: "info",
    isOpen: false,
  });

  const currentUserId = (session?.user as any)?.id;
  const isOwnProfile = currentUserId === user?.id;
  const connectionStatus = user?.connectionStatus || 'none';

  const handleConnect = async () => {
    if (!currentUserId || isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/connection-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: user.id }),
      });

      if (response.ok) {
        setToast({ message: "درخواست ارتباط ارسال شد", type: "success", isOpen: true });
        mutateUser();
      } else {
        const data = await response.json();
        setToast({ message: data.error || "خطا در ارسال درخواست", type: "error", isOpen: true });
      }
    } catch (error) {
      console.error('Error sending connection request:', error);
      setToast({ message: "خطا در ارسال درخواست", type: "error", isOpen: true });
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
        setToast({ message: "ارتباط قطع شد", type: "success", isOpen: true });
        mutateUser();
      } else {
        const data = await response.json();
        setToast({ message: data.error || "خطا در قطع ارتباط", type: "error", isOpen: true });
      }
    } catch (error) {
      console.error('Error disconnecting user:', error);
      setToast({ message: "خطا در قطع ارتباط", type: "error", isOpen: true });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelRequest = async () => {
    if (!currentUserId || isLoading) return;
    
    setIsLoading(true);
    try {
      // پیدا کردن درخواست ارسالی
      const requestsResponse = await fetch('/api/connection-requests?type=sent');
      const sentRequests = await requestsResponse.json();
      
      // پیدا کردن درخواست ارسالی به این کاربر
      const sentRequest = sentRequests.find((req: any) => 
        req.senderId === currentUserId && req.receiverId === user.id && req.status === 'pending'
      );

      if (sentRequest) {
        const response = await fetch(`/api/connection-requests/${sentRequest.id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setToast({ message: "درخواست لغو شد", type: "success", isOpen: true });
          mutateUser();
        } else {
          setToast({ message: "خطا در لغو درخواست", type: "error", isOpen: true });
        }
      }
    } catch (error) {
      console.error('Error canceling request:', error);
      setToast({ message: "خطا در لغو درخواست", type: "error", isOpen: true });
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
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-32">
      {/* Header */}
      <div className="px-6 py-4 flex items-center gap-4 border-b border-gray-100 dark:border-gray-800">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
          <ArrowArrowLeftLinear size={24} className="dark:text-white" />
        </button>
        <div>
          <h1 className="text-xl font-bold dark:text-white">{user.name}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">@{user.username}</p>
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Profile Info */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-3xl font-bold">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              user.name?.charAt(0)
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-1 dark:text-white">{user.name}</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
              {user?.major || "رشته تحصیلی"} {user?.year && `• ${user.year}`}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mb-6 justify-center max-w-sm mx-auto">
          <button
            onClick={() => router.push(`/user/${username}/connections`)}
            className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-center"
          >
            <div className="text-2xl font-bold mb-1 dark:text-white">{user._count?.connections || 0}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">ارتباط</div>
          </button>
          <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold mb-1 dark:text-white">{user._count?.posts || 0}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">پست</div>
          </div>
          <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold mb-1 dark:text-white">{user._count?.likes || 0}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">لایک</div>
          </div>
        </div>

        {/* Action Buttons */}
        {!isOwnProfile && (
          <div className="flex gap-3 mb-6">
            {connectionStatus === 'connected' ? (
              <button
                onClick={handleDisconnect}
                disabled={isLoading}
                className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-white rounded-full font-medium hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <EssetionalMinusBold size={20} />
                {isLoading ? 'در حال پردازش...' : 'قطع ارتباط'}
              </button>
            ) : connectionStatus === 'pending' ? (
              <button
                onClick={handleCancelRequest}
                disabled={isLoading}
                className="flex-1 py-3 bg-yellow-500 text-white rounded-full font-medium hover:bg-yellow-600 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <UsersUserAddBold size={20} />
                {isLoading ? 'در حال پردازش...' : 'در انتظار پاسخ'}
              </button>
            ) : connectionStatus === 'received' ? (
              <button
                onClick={() => router.push('/connection-requests')}
                className="flex-1 py-3 bg-green-500 text-white rounded-full font-medium hover:bg-green-600 flex items-center justify-center gap-2"
              >
                <UsersUserAddBold size={20} />
                پاسخ به درخواست
              </button>
            ) : (
              <button
                onClick={handleConnect}
                disabled={isLoading}
                className="flex-1 py-3 bg-black dark:bg-gray-700 text-white rounded-full font-medium hover:bg-gray-800 dark:hover:bg-gray-600 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <UsersUserAddBold size={20} />
                {isLoading ? 'در حال ارسال...' : 'درخواست ارتباط'}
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
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">هنوز پستی وجود ندارد</div>
            ) : (
              posts.map((post: any) => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  currentUserId={currentUserId}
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
          </div>
        )}
      </div>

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
