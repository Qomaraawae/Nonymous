"use client";

import { useState } from "react";
import { useBrowserNotification } from "@/lib/hooks/useBrowserNotification";

export default function NotificationButton() {
  const { permission, requestPermission, isSupported, isGranted } =
    useBrowserNotification();
  const [loading, setLoading] = useState(false);

  // Kalau browser tidak support, jangan tampilkan
  if (!isSupported) return null;

  // Kalau sudah granted, tampilkan badge kecil (opsional)
  if (isGranted) {
    return (
      <div
        title="Notifikasi aktif"
        className="w-9 h-9 rounded-full flex items-center justify-center text-green-600"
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
          strokeLinejoin="round"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      </div>
    );
  }

  // Kalau denied, tampilkan info
  if (permission === "denied") {
    return (
      <div
        title="Notifikasi diblokir. Aktifkan di pengaturan browser."
        className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400"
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
          strokeLinejoin="round"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          <line x1="2" y1="2" x2="22" y2="22" />
        </svg>
      </div>
    );
  }

  // Default: tampilkan tombol "Aktifkan"
  const handleClick = async () => {
    setLoading(true);
    await requestPermission();
    setLoading(false);
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      title="Aktifkan notifikasi browser"
      className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600 transition disabled:opacity-50"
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
        strokeLinejoin="round"
      >
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
    </button>
  );
}
