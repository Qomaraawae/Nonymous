"use client";

import { useEffect, useRef } from "react";
import { formatTime, formatDate } from "@/lib/utils/format";

type Message = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  } | null;
};

type Props = {
  messages: Message[];
  currentUserId: string;
  typingUsers?: { user_id: string; username: string }[];
};

export default function MessageList({
  messages,
  currentUserId,
  typingUsers = [],
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUsers]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 min-h-0">
        <div className="text-center px-4">
          <div className="text-5xl mb-3">💬</div>
          <p className="text-gray-400 text-sm">
            Belum ada pesan. Mulai percakapan!
          </p>
        </div>
      </div>
    );
  }

  let lastDate = "";

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-3 sm:p-4 space-y-3 min-h-0">
      {messages.map((msg) => {
        const isOwn = msg.user_id === currentUserId;
        const msgDate = formatDate(msg.created_at);
        const showDateDivider = msgDate !== lastDate;
        lastDate = msgDate;

        return (
          <div key={msg.id}>
            {showDateDivider && (
              <div className="flex items-center gap-2 my-6">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400 font-medium">
                  {msgDate}
                </span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>
            )}

            <div className={`flex gap-2 sm:gap-2.5 ${isOwn ? "flex-row-reverse" : ""}`}>
              <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-xs sm:text-sm font-semibold shrink-0">
                {msg.profiles?.username?.charAt(0).toUpperCase() ?? "?"}
              </div>

              <div
                className={`flex flex-col ${
                  isOwn ? "items-end" : "items-start"
                } max-w-[85%] sm:max-w-[70%]`}
              >
                <div className="flex items-baseline gap-2 mb-1 px-1">
                  <span className="text-xs font-semibold text-gray-700">
                    {isOwn ? "Kamu" : (msg.profiles?.username ?? "Unknown")}
                  </span>
                  <span className="text-xs text-gray-400">
                    {formatTime(msg.created_at)}
                  </span>
                </div>

                <div
                  className={`px-3.5 py-2 rounded-2xl text-sm whitespace-pre-wrap break-words shadow-sm ${
                    isOwn
                      ? "bg-blue-600 text-white rounded-tr-sm"
                      : "bg-white text-gray-800 border border-gray-200 rounded-tl-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {typingUsers.length > 0 && (
        <div className="flex items-center gap-2 px-2 py-1">
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"></span>
          </div>
          <span className="text-xs text-gray-500 italic">
            {typingUsers.length === 1
              ? `${typingUsers[0].username} sedang mengetik...`
              : `${typingUsers.length} orang sedang mengetik...`}
          </span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}