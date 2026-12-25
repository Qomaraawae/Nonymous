"use client";

import { useCallback, useEffect, useState } from "react";

type PermissionState = "default" | "granted" | "denied" | "unsupported";

export function useBrowserNotification() {
  const [permission, setPermission] = useState<PermissionState>("default");

  // Cek status permission saat mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission as PermissionState);
  }, []);

  /**
   * Minta izin notifikasi ke browser.
   * Harus dipanggil dari user interaction (klik tombol).
   */
  const requestPermission = useCallback(async (): Promise<PermissionState> => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return "unsupported";
    }

    if (Notification.permission === "granted") {
      setPermission("granted");
      return "granted";
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result as PermissionState);
      return result as PermissionState;
    } catch {
      setPermission("denied");
      return "denied";
    }
  }, []);

  /**
   * Tampilkan notifikasi OS.
   * @param title - Judul notifikasi
   * @param options - Opsi (body, icon, tag, dll)
   * @returns Notification instance atau null kalau gagal
   */
  const showNotification = useCallback(
    (title: string, options?: NotificationOptions): Notification | null => {
      if (typeof window === "undefined" || !("Notification" in window)) {
        return null;
      }
      if (Notification.permission !== "granted") return null;

      try {
        const notif = new Notification(title, {
          icon: "/notification-icon.png",
          badge: "/notification-icon.png",
          ...options,
        });
        return notif;
      } catch {
        return null;
      }
    },
    [],
  );

  return {
    permission,
    requestPermission,
    showNotification,
    isSupported: permission !== "unsupported",
    isGranted: permission === "granted",
  };
}
