// Helper functions for API calls

export async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('خطا در دریافت اطلاعات');
  return res.json();
}

export async function createPost(content: string, image?: string) {
  const res = await fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, image }),
  });
  if (!res.ok) throw new Error('خطا در ساخت پست');
  return res.json();
}

export async function likePost(postId: string) {
  const res = await fetch(`/api/posts/${postId}/like`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('خطا در لایک');
  return res.json();
}

export async function addComment(postId: string, content: string) {
  const res = await fetch(`/api/posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error('خطا در ثبت کامنت');
  return res.json();
}

export async function sendMessage(receiverId: string, content: string) {
  const res = await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ receiverId, content }),
  });
  if (!res.ok) throw new Error('خطا در ارسال پیام');
  return res.json();
}

export async function updateProfile(data: any) {
  const res = await fetch('/api/users/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('خطا در بروزرسانی پروفایل');
  return res.json();
}

export async function connectUser(connectedId: string) {
  const res = await fetch('/api/connections', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connectedId }),
  });
  if (!res.ok) throw new Error('خطا در ایجاد ارتباط');
  return res.json();
}
