"use client";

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
  return (
    <div className="h-screen flex bg-gray-50">
      {/* Sidebar DM */}
      <aside className="w-64 shrink-0 hidden md:block">
        <DMList conversations={conversations} currentUserId={currentUserId} />
      </aside>

      {/* Area kosong (seperti WhatsApp Web) */}
      <main className="flex-1 flex flex-col min-w-0 border-l border-gray-200">
        {/* Topbar minimalis */}
        <div className="border-b border-gray-200 px-4 py-3 flex items-center justify-end bg-white shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
              {currentUsername.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-700 hidden sm:inline">
              {currentUsername}
            </span>
          </div>
        </div>

        {/* Empty state */}
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <div className="mx-auto w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center mb-6">
              <span className="text-5xl">💬</span>
            </div>

            <h2 className="text-2xl font-semibold text-gray-800 mb-3">
              Nonymous untuk Web
            </h2>
            <p className="text-sm text-gray-500 leading-relaxed">
              Kirim dan terima pesan tanpa perlu menyimpan nomor telepon.
              <br />
              Pilih percakapan di sebelah kiri atau mulai chat baru.
            </p>
          </div>
        </div>

        {/* Footer hint */}
        <div className="py-3 text-center text-xs text-gray-400 border-t border-gray-100">
          🔒 Pesan pribadi · End-to-end via Supabase Realtime
        </div>
      </main>
    </div>
  );
}
