"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  roomName: string;
  username: string;
  onlineCount?: number;
  onlineUsers?: { user_id: string; username: string }[];
};

export default function ChatHeader({
  roomName,
  username,
  onlineCount = 0,
  onlineUsers = [],
}: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="border-b border-gray-200 px-4 py-3 flex items-center justify-between bg-white shrink-0">
      <div>
        <h1 className="font-bold text-lg text-gray-900">#{roomName}</h1>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          <span className="text-xs text-gray-500">{onlineCount} online</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {onlineUsers.length > 0 && (
          <div className="hidden sm:flex -space-x-2">
            {onlineUsers.slice(0, 3).map((u) => (
              <div
                key={u.user_id}
                title={u.username}
                className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-xs font-semibold border-2 border-white"
              >
                {u.username.charAt(0).toUpperCase()}
              </div>
            ))}
            {onlineUsers.length > 3 && (
              <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-semibold border-2 border-white">
                +{onlineUsers.length - 3}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
            {username.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-medium text-gray-700 hidden sm:inline">
            {username}
          </span>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="text-sm text-gray-500 hover:text-red-600 transition disabled:opacity-50"
        >
          {loggingOut ? "Keluar..." : "Logout"}
        </button>
      </div>
    </header>
  );
}
