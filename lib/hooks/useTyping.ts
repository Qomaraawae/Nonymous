"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type TypingUser = {
  user_id: string;
  username: string;
};

export function useTyping(roomId: string, userId: string, username: string) {
  const supabase = createClient();
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  useEffect(() => {
    const channel = supabase.channel(`typing:${roomId}`);
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        const {
          user_id,
          username: uname,
          is_typing,
        } = payload as {
          user_id: string;
          username: string;
          is_typing: boolean;
        };

        // Jangan tampilkan diri sendiri
        if (user_id === userId) return;

        // Clear timer lama untuk user ini
        const existing = timersRef.current.get(user_id);
        if (existing) clearTimeout(existing);

        if (is_typing) {
          setTypingUsers((prev) => {
            if (prev.some((u) => u.user_id === user_id)) return prev;
            return [...prev, { user_id, username: uname }];
          });

          // Auto-hapus setelah 2 detik
          const timer = setTimeout(() => {
            setTypingUsers((prev) => prev.filter((u) => u.user_id !== user_id));
            timersRef.current.delete(user_id);
          }, 2000);
          timersRef.current.set(user_id, timer);
        } else {
          setTypingUsers((prev) => prev.filter((u) => u.user_id !== user_id));
        }
      })
      .subscribe();

    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current.clear();
      supabase.removeChannel(channel);
    };
  }, [roomId, userId, supabase]);

  const sendTyping = (isTyping: boolean) => {
    channelRef.current?.send({
      type: "broadcast",
      event: "typing",
      payload: {
        user_id: userId,
        username,
        is_typing: isTyping,
      },
    });
  };

  return { typingUsers, sendTyping };
}
