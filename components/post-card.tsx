"use client";

import { useState, useEffect } from "react";
import { likePost } from "@/lib/api";
import { SupportLikeQuestionHeartLinear, SupportLikeQuestionHeartBold, EmailsMessagesSmsLinear, ArrowArrowUpLinear, SettingsMoreBold, ContentEditEditBold, EssetionalTrashBold } from "react-icons-sax";
import { ConfirmDialog } from "./confirm-dialog";
import { Toast } from "./toast";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    image?: string;
    userId: string;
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
    comments?: any[];
  };
  currentUserId?: string;
  onPostDeleted?: () => void;
  onPostUpdated?: () => void;
}

export function PostCard({ post, currentUserId, onPostDeleted, onPostUpdated }: PostCardProps) {
  const [likesCount, setLikesCount] = useState(post._count.likes);
  const [isLiked, setIsLiked] = useState(
    post.likes.some((like: any) => like.userId === currentUserId)
  );
  const [isLiking, setIsLiking] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<any[]>(post.comments || []);
  const [commentsCount, setCommentsCount] = useState(post._count.comments);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info"; isOpen: boolean }>({
    message: "",
    type: "info",
    isOpen: false,
  });
  
  const isOwner = currentUserId === post.userId;

  useEffect(() => {
    if (showComments && comments.length === 0) {
      fetchComments();
    }
  }, [showComments]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showMenu) {
        const target = event.target as HTMLElement;
        if (!target.closest('.post-menu')) {
          setShowMenu(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/posts/${post.id}`);
      const data = await response.json();
      setComments(data.comments || []);
    } catch (error) {
      console.error("خطا در دریافت کامنت‌ها:", error);
    }
  };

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

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });

      if (response.ok) {
        const comment = await response.json();
        setComments([...comments, comment]);
        setCommentsCount(prev => prev + 1);
        setNewComment("");
      }
    } catch (error) {
      console.error("خطا در ارسال کامنت:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editedContent.trim()) return;
    
    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editedContent }),
      });

      if (response.ok) {
        setIsEditing(false);
        setShowMenu(false);
        setToast({ message: "پست با موفقیت ویرایش شد", type: "success", isOpen: true });
        onPostUpdated?.();
      } else {
        setToast({ message: "خطا در ویرایش پست", type: "error", isOpen: true });
      }
    } catch (error) {
      console.error("خطا در ویرایش پست:", error);
      setToast({ message: "خطا در ویرایش پست", type: "error", isOpen: true });
    }
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setShowDeleteDialog(false);
        setToast({ message: "پست با موفقیت حذف شد", type: "success", isOpen: true });
        setTimeout(() => {
          onPostDeleted?.();
        }, 500);
      } else {
        setShowDeleteDialog(false);
        setToast({ message: "خطا در حذف پست", type: "error", isOpen: true });
      }
    } catch (error) {
      console.error("خطا در حذف پست:", error);
      setShowDeleteDialog(false);
      setToast({ message: "خطا در حذف پست", type: "error", isOpen: true });
    } finally {
      setIsDeleting(false);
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
    <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
      {/* Post Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 ${post.user.avatar ? 'overflow-hidden' : 'flex items-center justify-center text-white font-bold'}`}>
          {post.user.avatar ? (
            <img 
              src={post.user.avatar} 
              alt={post.user.name} 
              loading="lazy"
              className="w-full h-full rounded-full object-cover" 
            />
          ) : (
            post.user.name[0]
          )}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-sm dark:text-white">{post.user.name}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{timeAgo(post.createdAt)}</p>
        </div>
        {isOwner && (
          <div className="relative post-menu">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <SettingsMoreBold size={20} className="dark:text-white" />
            </button>
            {showMenu && (
              <div className="absolute left-0 top-10 bg-white dark:bg-gray-700 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-600 py-2 min-w-[150px] z-10">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-right text-sm hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2 dark:text-white"
                >
                  <ContentEditEditBold size={18} />
                  ویرایش
                </button>
                <button
                  onClick={() => {
                    setShowDeleteDialog(true);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-right text-sm hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2 text-red-500"
                >
                  <EssetionalTrashBold size={18} />
                  حذف
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Post Content */}
      {isEditing ? (
        <div className="mb-3">
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            onInput={(e) => setEditedContent((e.target as HTMLTextAreaElement).value)}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 dark:text-white min-h-[100px]"
            lang="fa"
            dir="auto"
            autoComplete="off"
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={handleEdit}
              className="px-4 py-2 bg-blue-500 text-white rounded-full text-sm hover:bg-blue-600"
            >
              ذخیره
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditedContent(post.content);
              }}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-white rounded-full text-sm hover:bg-gray-300 dark:hover:bg-gray-500"
            >
              انصراف
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm dark:text-gray-200 mb-3 whitespace-pre-wrap">
          {post.content.replace(/!\[image\]\(https?:\/\/[^\)]+\)/g, '').trim()}
        </p>
      )}

      {/* Post Images */}
      {(() => {
        const imageRegex = /!\[image\]\((https?:\/\/[^\)]+)\)/g;
        const images = [...post.content.matchAll(imageRegex)].map(match => match[1]);
        
        if (images.length === 0) return null;
        
        return (
          <div className={`mb-3 grid gap-2 ${
            images.length === 1 ? 'grid-cols-1' :
            images.length === 2 ? 'grid-cols-2' :
            images.length === 3 ? 'grid-cols-2' :
            'grid-cols-2'
          }`}>
            {images.slice(0, 4).map((img, idx) => (
              <div key={idx} className={`relative ${
                images.length === 3 && idx === 0 ? 'col-span-2' : ''
              }`}>
                <img 
                  src={img} 
                  alt="" 
                  loading="lazy"
                  className="w-full h-48 object-cover rounded-2xl bg-gray-200 dark:bg-gray-700"
                />
              </div>
            ))}
          </div>
        );
      })()}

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
        <button 
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors"
        >
          <EmailsMessagesSmsLinear size={20} />
          <span className="text-sm font-medium">{commentsCount}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          {/* Comments List */}
          <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">هنوز کامنتی وجود ندارد</p>
            ) : (
              comments.map((comment: any) => (
                <div key={comment.id} className="flex gap-2">
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex-shrink-0 ${comment.user.avatar ? 'overflow-hidden' : 'flex items-center justify-center text-white text-xs font-bold'}`}>
                    {comment.user.avatar ? (
                      <img 
                        src={comment.user.avatar} 
                        alt={comment.user.name} 
                        loading="lazy"
                        className="w-full h-full rounded-full object-cover" 
                      />
                    ) : (
                      comment.user.name[0]
                    )}
                  </div>
                  <div className="flex-1 bg-white rounded-2xl px-3 py-2">
                    <p className="font-medium text-xs mb-1">{comment.user.name}</p>
                    <p className="text-sm">{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Comment Form */}
          <form onSubmit={handleSubmitComment} className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onInput={(e) => setNewComment((e.target as HTMLInputElement).value)}
              placeholder="نظر خود را بنویسید..."
              className="flex-1 px-4 py-2 bg-white border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isSubmitting}
              lang="fa"
              dir="auto"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isSubmitting || !newComment.trim()}
              className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowArrowUpLinear size={20} className="-rotate-90" />
            </button>
          </form>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteConfirm}
        title="حذف پست"
        message="آیا مطمئن هستید که می‌خواهید این پست را حذف کنید؟ این عملیات قابل بازگشت نیست."
        confirmText="حذف"
        cancelText="انصراف"
        isLoading={isDeleting}
      />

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
