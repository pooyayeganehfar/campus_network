import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-gray-200 dark:text-gray-800">404</h1>
        <h2 className="text-2xl font-bold mt-4 mb-2 dark:text-white">
          صفحه پیدا نشد
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          صفحه‌ای که دنبالش می‌گردید وجود نداره
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-full font-medium hover:opacity-90 transition-opacity"
        >
          بازگشت به خانه
        </Link>
      </div>
    </div>
  );
}
