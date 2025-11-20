import { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-900">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 p-4">
          <h2 className="text-xl font-bold mb-6">مدیریت Campus</h2>
          <nav className="space-y-2">
            <a href="/admin" className="block p-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800">
              داشبورد
            </a>
            <a href="/admin/users" className="block p-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800">
              کاربران
            </a>
            <a href="/admin/ads" className="block p-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800">
              تبلیغات
            </a>
          </nav>
        </aside>
        
        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
