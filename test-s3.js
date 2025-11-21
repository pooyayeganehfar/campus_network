// تست اتصال به Liara Object Storage
const { S3Client, ListBucketsCommand } = require("@aws-sdk/client-s3");

const s3Client = new S3Client({
  region: "us-east-1",
  endpoint: process.env.LIARA_ENDPOINT,
  credentials: {
    accessKeyId: process.env.LIARA_ACCESS_KEY,
    secretAccessKey: process.env.LIARA_SECRET_KEY,
  },
  forcePathStyle: true,
});

async function testConnection() {
  console.log('Testing Liara Object Storage connection...');
  console.log('Endpoint:', process.env.LIARA_ENDPOINT);
  console.log('Access Key:', process.env.LIARA_ACCESS_KEY);
  console.log('Bucket:', process.env.LIARA_BUCKET_NAME);
  
  try {
    const command = new ListBucketsCommand({});
    const response = await s3Client.send(command);
    console.log('✅ Connection successful!');
    console.log('Buckets:', response.Buckets?.map(b => b.Name));
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.error('Full error:', error);
  }
}

testConnection();
