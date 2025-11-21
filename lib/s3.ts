import { S3Client } from "@aws-sdk/client-s3";

export const s3Client = new S3Client({
  region: "us-east-1", // Liara نیاز به region داره ولی مهم نیست چی باشه
  endpoint: process.env.LIARA_ENDPOINT,
  credentials: {
    accessKeyId: process.env.LIARA_ACCESS_KEY!,
    secretAccessKey: process.env.LIARA_SECRET_KEY!,
  },
  forcePathStyle: true, // برای سازگاری با S3-compatible services
});

export const BUCKET_NAME = process.env.LIARA_BUCKET_NAME!;
