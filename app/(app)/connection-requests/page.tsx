"use client";

import { ArrowArrowLeftLinear, UsersUserAddBold, EssetionalTickCircleBold, EssetionalCloseCircleBold } from "react-icons-sax";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { useState } from "react";

export default function ConnectionRequestsPage() {
  const router = useRouter();
  const { data: requests, mutate } = useSWR('/api/connection-requests', fetcher);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleAccept = async (requestId: string) => {
    setProcessingId(requestId);
    try {
      const response = await fetch(`/api/connection-requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'accept' }),
      });

      if (response.ok) {
        mutate();
      } else {
        const data = await response.json();
        alert(data.error || 'خطا در قبول درخواست');
      }
    } catch (error) {
      console.error('Error accepting request:', error);
      alert('خطا در قبول درخواست');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (requestId: string) => {
    setProcessingId(requestId);
    try {
      const response = await fetch(`/api/connection-requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject' }),
      });

      if (response.ok) {
        mutate();
      } else {
        const data = await response.json();
        alert(data.error || 'خطا در رد درخواست');
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('خطا در رد درخواست');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-32">
      {/* Header */}
      <div className="px-6 py-4 flex items-center gap-4 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
          <ArrowArrowLeftLinear size={24} className="dark:text-white" />
        </button>
        <h1 className="text-xl font-bold dark:text-white">درخواست‌های ارتباط</h1>
      </div>

      {/* Requests List */}
      <div className="px-6 py-6">
        {!requests ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">در حال بارگذاری...</div>
        ) : requests.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <UsersUserAddBold size={40} className="text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">درخواستی وجود ندارد</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request: any) => (
              <div
                key={request.id}
                className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-4 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white text-xl font-bold">
                    {request.sender.avatar ? (
                      <img 
                        src={request.sender.avatar} 
                        alt={request.sender.name} 
                        className="w-full h-full rounded-full object-cover" 
                      />
                    ) : (
                      request.sender.name[0]
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-base dark:text-white">{request.sender.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">@{request.sender.username}</p>
                    {request.sender.major && (
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        {request.sender.major}
                        {request.sender.university && ` • ${request.sender.university}`}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleAccept(request.id)}
                    disabled={processingId === request.id}
                    className="flex-1 py-3 bg-blue-500 text-white rounded-full font-medium hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <EssetionalTickCircleBold size={20} />
                    {processingId === request.id ? 'در حال پردازش...' : 'قبول'}
                  </button>
                  <button
                    onClick={() => handleReject(request.id)}
                    disabled={processingId === request.id}
                    className="flex-1 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-white rounded-full font-medium hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <EssetionalCloseCircleBold size={20} />
                    {processingId === request.id ? 'در حال پردازش...' : 'رد'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
