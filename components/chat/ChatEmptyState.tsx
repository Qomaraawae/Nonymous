"use client";

import { useState } from "react";
import DMList from "./DMList";

type DMConversation = {
  roomId: string;
  otherUser: {
    id: string;
    username: string;
    avatar_url: string | null;
  };
  lastMessage: {
    content: string;
    created_at: string;
    isOwn: boolean;
  } | null;
  unreadCount: number;
};

type Props = {
  conversations: DMConversation[];
  currentUserId: string;
  currentUsername: string;
};

export default function ChatEmptyState({
  conversations,
  currentUserId,
  currentUsername,
}: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="h-dvh flex bg-gray-50 overflow-hidden">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar DM: drawer di mobile, static di desktop */}
      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-50
          w-72 md:w-64 shrink-0
          transform transition-transform duration-200 ease-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <DMList conversations={conversations} currentUserId={currentUserId} />
      </aside>

      {/* Area kosong (seperti WhatsApp Web) */}
      <main className="flex-1 flex flex-col min-w-0 min-h-0 border-l border-gray-200">
        {/* Topbar */}
        <div className="border-b border-gray-200 px-3 sm:px-4 py-3 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {/* Tombol hamburger — hanya mobile */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden w-9 h-9 -ml-1 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600 shrink-0"
              aria-label="Buka daftar chat"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            <span className="font-bold text-base sm:text-lg text-gray-900 truncate">
              Nonymous
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
              {currentUsername.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-700 hidden lg:inline">
              {currentUsername}
            </span>
          </div>
        </div>

        {/* Empty state */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 min-h-0">
          <div className="text-center max-w-md">
            <div className="mx-auto w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-blue-50 flex items-center justify-center mb-5 sm:mb-6">
              <span className="text-4xl sm:text-5xl">💬</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2 sm:mb-3">
              Nonymous untuk Web
            </h2>

            <p className="text-sm text-gray-500 leading-relaxed">
              Kirim dan terima pesan tanpa perlu menyimpan nomor telepon.
            </p>

            <p className="text-sm text-gray-500 leading-relaxed mt-1">
              <span className="md:hidden">
                Ketuk tombol menu di kiri atas untuk melihat percakapan, atau
                mulai chat baru.
              </span>
              <span className="hidden md:inline">
                Pilih percakapan di sebelah kiri atau mulai chat baru.
              </span>
            </p>
          </div>
        </div>

        {/* Footer hint */}
        <div className="py-3 px-4 text-center text-xs text-gray-400 border-t border-gray-100 shrink-0">
          🔒 Pesan pribadi · End-to-end via Supabase Realtime
        </div>
      </main>
    </div>
  );
}
