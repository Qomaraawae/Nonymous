"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { formatTime } from "@/lib/utils/format";
import NewChatModal from "./NewChatModal";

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
};

export default function DMList({ conversations, currentUserId }: Props) {
  const params = useParams();
  const activeRoomId = params?.roomId as string | undefined;
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <nav className="flex flex-col h-full bg-white border-r border-gray-200">
        {/* Header */}
        <div className="px-4 py-4 border-b border-gray-200">
          <h2 className="font-bold text-lg text-gray-900">Nonymous</h2>
        </div>

        {/* Tombol New Chat */}
        <div className="px-3 pt-3 pb-2">
          <button
            onClick={() => setModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition"
          >
            <span className="text-base leading-none">+</span>
            <span>Chat Baru</span>
          </button>
        </div>

        {/* Label */}
        <div className="px-3 pt-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-2">
            Percakapan
          </p>
        </div>

        {/* List DM */}
        <ul className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {conversations.length === 0 && (
            <li className="text-center py-8 px-4">
              <p className="text-xs text-gray-400">
                Belum ada percakapan.
                <br />
                Klik "Chat Baru" untuk mulai.
              </p>
            </li>
          )}

          {conversations.map((conv) => {
            const isActive = conv.roomId === activeRoomId;
            const hasUnread = conv.unreadCount > 0;
            const preview = conv.lastMessage
              ? `${conv.lastMessage.isOwn ? "Kamu: " : ""}${conv.lastMessage.content}`
              : "Belum ada pesan";

            return (
              <li key={conv.roomId}>
                <Link
                  href={`/chat/${conv.roomId}`}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
                      isActive
                        ? "bg-white text-blue-600"
                        : "bg-gradient-to-br from-blue-500 to-blue-600 text-white"
                    }`}
                  >
                    {conv.otherUser.username.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm truncate ${
                          hasUnread && !isActive ? "font-bold" : "font-medium"
                        }`}
                      >
                        {conv.otherUser.username}
                      </span>
                      {conv.lastMessage && (
                        <span
                          className={`text-xs shrink-0 ${
                            isActive
                              ? "text-blue-100"
                              : hasUnread
                                ? "text-blue-600 font-semibold"
                                : "text-gray-400"
                          }`}
                        >
                          {formatTime(conv.lastMessage.created_at)}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs truncate mt-0.5 ${
                        isActive
                          ? "text-blue-100"
                          : hasUnread
                            ? "text-gray-700 font-medium"
                            : "text-gray-500"
                      }`}
                    >
                      {preview}
                    </p>
                  </div>

                  {hasUnread && !isActive && (
                    <span className="ml-1 min-w-[20px] h-5 px-1.5 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                      {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Footer: Keluar dari Chat */}
        <div className="border-t border-gray-200 p-3">
          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition"
          >
            <span>←</span>
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </nav>

      <NewChatModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
