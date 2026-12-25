"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type PresenceUser = {
  user_id: string;
  username: string;
  online_at: string;
};

export function usePresence(roomId: string, userId: string, username: string) {
  const supabase = createClient();
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([]);

  useEffect(() => {
    const channel = supabase.channel(`presence:${roomId}`, {
      config: {
        presence: {
          key: userId,
        },
      },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const users: PresenceUser[] = [];

        Object.values(state).forEach((presences) => {
          presences.forEach((p) => {
            const presence = p as unknown as PresenceUser;
            if (!users.some((u) => u.user_id === presence.user_id)) {
              users.push(presence);
            }
          });
        });

        setOnlineUsers(users);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            user_id: userId,
            username,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, userId, username, supabase]);

  return onlineUsers;
}
