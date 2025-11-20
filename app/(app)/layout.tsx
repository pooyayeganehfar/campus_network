"use client";

import { ReactNode } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { AuthGuard } from "@/components/auth-guard";
import { usePathname } from "next/navigation";

export default function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isInChat = pathname?.startsWith("/messages/") && pathname !== "/messages";

  return (
    <AuthGuard>
      <div className="min-h-screen bg-white dark:bg-gray-900">
        {children}
        {!isInChat && <BottomNav />}
      </div>
    </AuthGuard>
  );
}
