"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import NotificationButton from "./NotificationButton";

type Props = {
  roomId: string;
  otherUsername: string;
  currentUsername: string;
  onlineCount?: number;
  onlineUsers?: { user_id: string; username: string }[];
  onMenuClick?: () => void;
};

export default function DMHeader({
  roomId,
  otherUsername,
  currentUsername,
  onlineCount = 0,
  onlineUsers = [],
  onMenuClick,
}: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const isOtherOnline = onlineUsers.some((u) => u.username === otherUsername);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const handleLeaveView = () => {
    setMenuOpen(false);
    router.push("/chat");
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="border-b border-gray-200 px-3 sm:px-4 py-3 flex items-center justify-between bg-white shrink-0 gap-2">
      {/* Left: menu mobile + info lawan bicara */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Tombol hamburger — hanya mobile */}
        <button
          onClick={onMenuClick}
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

        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-sm font-semibold shrink-0">
          {otherUsername.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h1 className="font-bold text-base sm:text-lg text-gray-900 leading-tight truncate">
            {otherUsername}
          </h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span
              className={`w-2 h-2 rounded-full ${
                isOtherOnline ? "bg-green-500" : "bg-gray-300"
              }`}
            ></span>
            <span className="text-xs text-gray-500">
              {isOtherOnline ? "Online" : "Offline"}
            </span>
          </div>
        </div>
      </div>

      {/* Right: notif + user + menu */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <NotificationButton />

        <div className="hidden lg:flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
            {currentUsername.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-medium text-gray-700">
            {currentUsername}
          </span>
        </div>

        {/* Menu ⋮ */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600 transition"
            title="Menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50">
              <button
                onClick={handleLeaveView}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition flex items-center gap-2"
              >
                <span>←</span>
                <span>Keluar dari Chat</span>
              </button>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition flex items-center gap-2 disabled:opacity-50"
              >
                <span>↪️</span>
                <span>{loggingOut ? "Keluar..." : "Logout"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
