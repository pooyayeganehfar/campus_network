"use client";

import { ArrowArrowLeftLinear, EssetionalAddBold, EmailsMessagesSendLinear, VideoAudioImageMicrophoneLinear, SettingsMoreLinear } from "react-icons-sax";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";

export default function ChatPage() {
  const params = useParams();
  const receiverId = params.id as string;
  const { data: session } = useSession();
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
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

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 bg-white">
        <Link href="/messages" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100">
          <ArrowArrowLeftLinear size={24} className="text-gray-700" />
        </Link>
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg">
          {otherUser?.name?.[0] || "?"}
        </div>
        <div className="flex-1">
          <h2 className="font-bold text-lg">{otherUser?.name || "در حال بارگذاری..."}</h2>
          <p className="text-xs text-gray-500">@{otherUser?.username}</p>
        </div>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100">
          <SettingsMoreLinear size={24} className="text-gray-700" />
        </button>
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
            return (
              <div
                key={msg.id}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-[70%]">
                  <div
                    className={`rounded-3xl px-4 py-3 shadow-sm ${
                      isMe
                        ? "bg-black text-white rounded-br-md"
                        : "bg-gray-100 text-gray-900 rounded-bl-md"
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                  </div>
                  <p className={`text-xs text-gray-500 mt-1 px-2 ${isMe ? "text-left" : "text-right"}`}>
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
      <div className="px-6 py-4 border-t border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200">
            <EssetionalAddBold size={20} className="text-gray-700" />
          </button>
          
          <div className="flex-1">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="پیام خود را بنویسید..."
              className="w-full bg-gray-100 rounded-full px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
              disabled={isSending}
            />
          </div>
          
          {message.trim() ? (
            <button 
              onClick={handleSend}
              disabled={isSending}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-black hover:bg-gray-800 disabled:opacity-50"
            >
              <EmailsMessagesSendLinear size={20} className="text-white" />
            </button>
          ) : (
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-black hover:bg-gray-800">
              <VideoAudioImageMicrophoneLinear size={20} className="text-white" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
