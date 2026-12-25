"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import DMList from "./DMList";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import DMHeader from "./DMHeader";
import { usePresence } from "@/lib/hooks/usePresence";
import { useTyping } from "@/lib/hooks/useTyping";
import { useBrowserNotification } from "@/lib/hooks/useBrowserNotification";
import { markAsRead } from "@/lib/actions/dm";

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
  roomId: string;
  conversations: DMConversation[];
  messages: Message[];
  currentUserId: string;
  currentUsername: string;
  otherUser: {
    id: string;
    username: string;
  };
};

export default function RoomView({
  roomId,
  conversations,
  messages: initialMessages,
  currentUserId,
  currentUsername,
  otherUser,
}: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const onlineUsers = usePresence(roomId, currentUserId, currentUsername);
  const { typingUsers, sendTyping } = useTyping(
    roomId,
    currentUserId,
    currentUsername,
  );
  const { showNotification } = useBrowserNotification();

  const markCurrentAsRead = useCallback(() => {
    markAsRead(roomId).catch(console.error);
  }, [roomId]);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  // Mark as read saat buka DM
  useEffect(() => {
    markCurrentAsRead();
  }, [roomId, markCurrentAsRead]);

  // Mark as read saat tab kembali focus
  useEffect(() => {
    const handleFocus = () => markCurrentAsRead();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [markCurrentAsRead]);

  // Subscribe ke real-time messages + notifikasi
  useEffect(() => {
    const channel = supabase
      .channel(`room:${roomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `room_id=eq.${roomId}`,
        },
        async (payload) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("username, avatar_url")
            .eq("id", payload.new.user_id)
            .single();

          const newMessage: Message = {
            id: payload.new.id as string,
            content: payload.new.content as string,
            created_at: payload.new.created_at as string,
            user_id: payload.new.user_id as string,
            profiles: profile ?? null,
          };

          setMessages((prev) => {
            if (prev.some((m) => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });

          const isFromOther = payload.new.user_id !== currentUserId;
          const isTabHidden = document.visibilityState !== "visible";

          if (isFromOther && isTabHidden) {
            const senderName = profile?.username ?? "Seseorang";
            const preview =
              newMessage.content.length > 80
                ? newMessage.content.slice(0, 80) + "..."
                : newMessage.content;

            const notif = showNotification(`Pesan baru dari ${senderName}`, {
              body: preview,
              tag: `dm-${roomId}`,
              icon: "/notification-icon.png",
              badge: "/notification-icon.png",
            });

            if (notif) {
              notif.onclick = () => {
                window.focus();
                router.push(`/chat/${roomId}`);
                notif.close();
              };
            }
          }

          if (isFromOther && document.visibilityState === "visible") {
            markCurrentAsRead();
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [
    roomId,
    supabase,
    currentUserId,
    markCurrentAsRead,
    showNotification,
    router,
  ]);

  const handleSend = async (content: string) => {
    const { data, error } = await supabase
      .from("messages")
      .insert({
        room_id: roomId,
        user_id: currentUserId,
        content,
      })
      .select(
        `
        id,
        content,
        created_at,
        user_id,
        profiles ( username, avatar_url )
      `,
      )
      .single();

    if (error) {
      console.error("Gagal kirim pesan:", error);
      return;
    }

    const normalized: Message = {
      id: data.id,
      content: data.content,
      created_at: data.created_at,
      user_id: data.user_id,
      profiles: Array.isArray(data.profiles)
        ? (data.profiles[0] ?? null)
        : data.profiles,
    };

    setMessages((prev) => {
      if (prev.some((m) => m.id === normalized.id)) return prev;
      return [...prev, normalized];
    });

    markCurrentAsRead();
  };

  return (
    <div className="h-dvh flex bg-gray-50 overflow-hidden">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar: drawer di mobile, static di desktop */}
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

      <main className="flex-1 flex flex-col min-w-0 min-h-0">
        <DMHeader
          roomId={roomId}
          otherUsername={otherUser.username}
          currentUsername={currentUsername}
          onlineCount={onlineUsers.length}
          onlineUsers={onlineUsers}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <MessageList
          messages={messages}
          currentUserId={currentUserId}
          typingUsers={typingUsers}
        />
        <MessageInput onSend={handleSend} onTyping={sendTyping} />
      </main>
    </div>
  );
}
