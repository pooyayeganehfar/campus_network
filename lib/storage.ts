// Liara Object Storage Configuration
export const LIARA_STORAGE = {
  accessKey: 'nc8ti371p7aq7lak',
  secretKey: 'e03bc029-4c39-410d-aaf1-6acf65495f09',
  endpoint: 'https://storage.iran.liara.space',
  bucket: 'hamsues', // نام bucket که در Liara ساخته شده
};

export async function uploadToLiara(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  
  // ساخت نام یونیک برای فایل
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(7);
  const extension = file.name.split('.').pop();
  const fileName = `avatars/${timestamp}-${randomString}.${extension}`;
  
  try {
    // آپلود به Liara از طریق API route
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('خطا در آپلود فایل');
    }

    const data = await response.json();
    return data.url;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
}
