"use client";

import { useState } from "react";
import { likePost } from "@/lib/api";
import { SupportLikeQuestionHeartLinear, SupportLikeQuestionHeartBold, EmailsMessagesSmsLinear } from "react-icons-sax";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    image?: string;
    user: {
      name: string;
      avatar?: string;
    };
    createdAt: string;
    _count: {
      likes: number;
      comments: number;
    };
    likes: any[];
  };
  currentUserId?: string;
}

export function PostCard({ post, currentUserId }: PostCardProps) {
  const [likesCount, setLikesCount] = useState(post._count.likes);
  const [isLiked, setIsLiked] = useState(
    post.likes.some((like: any) => like.userId === currentUserId)
  );
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    
    try {
      const result = await likePost(post.id);
      setIsLiked(result.liked);
      setLikesCount(prev => result.liked ? prev + 1 : prev - 1);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLiking(false);
    }
  };

  const timeAgo = (date: string) => {
    const now = new Date();
    const postDate = new Date(date);
    const diff = Math.floor((now.getTime() - postDate.getTime()) / 1000);
    
    if (diff < 60) return "همین الان";
    if (diff < 3600) return `${Math.floor(diff / 60)} دقیقه پیش`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ساعت پیش`;
    return `${Math.floor(diff / 86400)} روز پیش`;
  };

  return (
    <div className="bg-gray-50 rounded-3xl p-4 border border-gray-200 shadow-sm">
      {/* Post Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 ${post.user.avatar ? '' : 'flex items-center justify-center text-white font-bold'}`}>
          {post.user.avatar ? (
            <img src={post.user.avatar} alt={post.user.name} className="w-full h-full rounded-full object-cover" />
          ) : (
            post.user.name[0]
          )}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-sm">{post.user.name}</h3>
          <p className="text-xs text-gray-500">{timeAgo(post.createdAt)}</p>
        </div>
      </div>

      {/* Post Content */}
      <p className="text-sm mb-3">{post.content}</p>

      {/* Post Image */}
      {post.image && (
        <div className="w-full h-48 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 mb-3"></div>
      )}

      {/* Post Actions */}
      <div className="flex items-center gap-6 pt-2">
        <button 
          onClick={handleLike}
          disabled={isLiking}
          className={`flex items-center gap-2 transition-colors ${
            isLiked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
          }`}
        >
          {isLiked ? (
            <SupportLikeQuestionHeartBold size={20} />
          ) : (
            <SupportLikeQuestionHeartLinear size={20} />
          )}
          <span className="text-sm font-medium">{likesCount}</span>
        </button>
        <button className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors">
          <EmailsMessagesSmsLinear size={20} />
          <span className="text-sm font-medium">{post._count.comments}</span>
        </button>
      </div>
    </div>
  );
}
