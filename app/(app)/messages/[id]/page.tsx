"use client";

import { ArrowArrowLeftLinear, EssetionalAddBold, ArrowArrowUpLinear, VideoAudioImageMicrophoneBold, SettingsMoreBold, EssetionalTrashBold } from "react-icons-sax";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const receiverId = params.id as string;
  const { data: session } = useSession();
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteChatDialog, setShowDeleteChatDialog] = useState(false);
  const [showDeleteMessageDialog, setShowDeleteMessageDialog] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { data: messages, mutate } = useSWR(
    receiverId ? `/api/messages?userId=${receiverId}` : null,
    fetcher,
    { refreshInterval: 3000 } // رفرش هر 3 ثانیه
  );
  
  const { data: otherUser } = useSWR(
    receiverId ? `/api/users/${receiverId}` : null,
    fetcher
  );

  const currentUserId = (session?.user as any)?.id;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!message.trim() || isSending) return;

    setIsSending(true);
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId,
          content: message.trim(),
        }),
      });

      if (response.ok) {
        setMessage("");
        mutate();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    setMessageToDelete(messageId);
    setShowDeleteMessageDialog(true);
  };

  const confirmDeleteMessage = async () => {
    if (!messageToDelete) return;

    try {
      const response = await fetch(`/api/messages/delete/${messageToDelete}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        mutate();
        setSelectedMessage(null);
      }
    } catch (error) {
      console.error('Error deleting message:', error);
    } finally {
      setShowDeleteMessageDialog(false);
      setMessageToDelete(null);
    }
  };

  const handleDeleteChat = async () => {
    setIsDeleting(true);
    try {
      // حذف تمام پیام‌های من در این گفتگو
      const myMessages = messages?.filter((msg: any) => msg.senderId === currentUserId) || [];
      
      for (const msg of myMessages) {
        await fetch(`/api/messages/delete/${msg.id}`, {
          method: 'DELETE',
        });
      }
      
      setShowMenu(false);
      setShowDeleteChatDialog(false);
      // بازگشت به لیست پیام‌ها
      router.push('/messages');
    } catch (error) {
      console.error('Error deleting chat:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <Link href="/messages" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
          <ArrowArrowLeftLinear size={24} className="text-gray-700 dark:text-white" />
        </Link>
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg">
          {otherUser?.name?.[0] || "?"}
        </div>
        <div className="flex-1">
          <h2 className="font-bold text-lg dark:text-white">{otherUser?.name || "در حال بارگذاری..."}</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">@{otherUser?.username}</p>
        </div>
        <div className="relative">
          <button 
            onClick={() => setShowMenu(!showMenu)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <SettingsMoreBold size={24} className="text-gray-700 dark:text-white" />
          </button>
          
          {showMenu && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute left-0 top-12 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 min-w-[200px] z-50">
                <button
                  onClick={() => {
                    setShowDeleteChatDialog(true);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-3 text-right text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-red-500"
                >
                  <EssetionalTrashBold size={18} />
                  حذف چت
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {!messages ? (
          <div className="text-center py-8 text-gray-500">در حال بارگذاری...</div>
        ) : messages.length === 0 ? (
          <div className="text-center py-8 text-gray-500">هنوز پیامی وجود ندارد</div>
        ) : (
          messages.map((msg: any) => {
            const isMe = msg.senderId === currentUserId;
            let touchTimer: NodeJS.Timeout;
            
            const handleTouchStart = () => {
              if (!isMe) return;
              touchTimer = setTimeout(() => {
                if (confirm('آیا می‌خواهید این پیام را حذف کنید?')) {
                  handleDeleteMessage(msg.id);
                }
              }, 500); // 500ms long press
            };
            
            const handleTouchEnd = () => {
              clearTimeout(touchTimer);
            };
            
            return (
              <div
                key={msg.id}
                className={`flex ${isMe ? "justify-start" : "justify-end"} group`}
              >
                <div className="max-w-[70%] relative">
                  <div
                    className={`rounded-3xl px-4 py-3 shadow-sm ${
                      isMe
                        ? "bg-black text-white rounded-tr-md"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-md"
                    }`}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    onTouchMove={handleTouchEnd}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  
                  {/* دکمه حذف - فقط برای دسکتاپ */}
                  {isMe && (
                    <button
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="absolute -top-2 -left-2 w-6 h-6 bg-red-500 rounded-full items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex"
                      title="حذف پیام"
                    >
                      <EssetionalTrashBold size={12} className="text-white" />
                    </button>
                  )}
                  
                  <p className={`text-xs text-gray-500 dark:text-gray-400 mt-1 px-2 ${isMe ? "text-right" : "text-left"}`}>
                    {new Date(msg.createdAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3">
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700">
            <EssetionalAddBold size={20} className="text-gray-700 dark:text-white" />
          </button>
          
          <div className="flex-1">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onInput={(e) => setMessage((e.target as HTMLInputElement).value)}
              onKeyPress={handleKeyPress}
              placeholder="پیام خود را بنویسید... 💬"
              className="w-full bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-700 dark:text-white"
              disabled={isSending}
              lang="fa"
              dir="auto"
              autoComplete="off"
            />
          </div>
          
          {message.trim() ? (
            <button 
              onClick={handleSend}
              disabled={isSending}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-black dark:bg-gray-700 hover:bg-gray-800 dark:hover:bg-gray-600 disabled:opacity-50"
            >
              <ArrowArrowUpLinear size={20} className="text-white" />
            </button>
          ) : (
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-black dark:bg-gray-700 hover:bg-gray-800 dark:hover:bg-gray-600">
              <VideoAudioImageMicrophoneBold size={20} className="text-white" />
            </button>
          )}
        </div>
      </div>

      {/* Delete Chat Dialog */}
      <ConfirmDialog
        isOpen={showDeleteChatDialog}
        onClose={() => setShowDeleteChatDialog(false)}
        onConfirm={handleDeleteChat}
        title="حذف چت"
        message="آیا مطمئن هستید که می‌خواهید این گفتگو را حذف کنید؟ تمام پیام‌های شما حذف خواهند شد."
        confirmText="حذف"
        cancelText="انصراف"
        isLoading={isDeleting}
      />

      {/* Delete Message Dialog */}
      <ConfirmDialog
        isOpen={showDeleteMessageDialog}
        onClose={() => {
          setShowDeleteMessageDialog(false);
          setMessageToDelete(null);
        }}
        onConfirm={confirmDeleteMessage}
        title="حذف پیام"
        message="آیا مطمئن هستید که می‌خواهید این پیام را حذف کنید؟"
        confirmText="حذف"
        cancelText="انصراف"
      />
    </div>
  );
}
