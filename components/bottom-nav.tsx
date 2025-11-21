"use client";

import Link from "next/link";
import {
  SearchSearchNormalLinear,
  SearchSearchNormalBold,
  EmailsMessagesSmsLinear,
  EmailsMessagesSmsBold,
  UsersUserLinear,
  UsersUserBold,
} from "react-icons-sax";
import { usePathname } from "next/navigation";

export function BottomNav() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      {/* گوشه‌های معکوس */}
      <div className="relative h-8 bg-transparent pointer-events-none">
        {/* گوشه چپ */}
        <div 
          className="absolute left-0 bottom-0 w-8 h-8 rotate-180 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at bottom left, transparent 32px, black 32px)'
          }}
        ></div>
        
        {/* گوشه راست */}
        <div 
          className="absolute right-0 bottom-0 w-8 h-8 rotate-180 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at bottom right, transparent 32px, black 32px)'
          }}
        ></div>
      </div>
      
      {/* Navigation Bar */}
      <nav className="bg-black pb-safe pt-4 px-6 pointer-events-auto" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}>
        <div className="flex justify-around items-center max-w-lg mx-auto">
          <Link
            href="/profile"
            className={`relative flex items-center justify-center w-12 h-12 rounded-full transition-colors ${
              isActive("/profile") ? "bg-white" : "bg-zinc-800"
            }`}
          >
            {isActive("/profile") ? (
              <UsersUserBold size={24} className="text-black" />
            ) : (
              <UsersUserLinear size={24} className="text-white" />
            )}
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-black"></span>
          </Link>

          <Link
            href="/search"
            className={`flex items-center justify-center w-12 h-12 rounded-full transition-colors ${
              isActive("/search") ? "bg-white" : "bg-zinc-800"
            }`}
          >
            {isActive("/search") ? (
              <SearchSearchNormalBold size={24} className="text-black" />
            ) : (
              <SearchSearchNormalLinear size={24} className="text-white" />
            )}
          </Link>

          <Link
            href="/messages"
            className={`flex items-center justify-center w-12 h-12 rounded-full transition-colors ${
              isActive("/messages") ? "bg-white" : "bg-zinc-800"
            }`}
          >
            {isActive("/messages") ? (
              <EmailsMessagesSmsBold size={24} className="text-black" />
            ) : (
              <EmailsMessagesSmsLinear size={24} className="text-white" />
            )}
          </Link>
        </div>
      </nav>
    </div>
  );
}
