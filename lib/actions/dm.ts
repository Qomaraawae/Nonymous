"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type DMConversation = {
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

export type UserSearchResult = {
  id: string;
  username: string;
  avatar_url: string | null;
};

export async function createDM(targetUserId: string): Promise<{
  roomId?: string;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };
  if (user.id === targetUserId) return { error: "Cannot DM yourself" };

  const { data, error } = await supabase.rpc("find_or_create_dm", {
    target_user_id: targetUserId,
  });

  if (error) return { error: error.message };
  if (!data) return { error: "Failed to create DM" };

  revalidatePath("/chat");
  return { roomId: data as string };
}

export async function listMyDMs(): Promise<DMConversation[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: memberships } = await supabase
    .from("room_members")
    .select(
      `
      room_id,
      last_read_at,
      rooms!inner (
        id,
        is_dm
      )
    `,
    )
    .eq("user_id", user.id);

  if (!memberships || memberships.length === 0) return [];

  const dmMemberships = memberships.filter((m: any) => m.rooms?.is_dm === true);

  if (dmMemberships.length === 0) return [];

  const dmRoomIds = dmMemberships.map((m: any) => m.room_id);

  const { data: allMembers } = await supabase
    .from("room_members")
    .select(
      `
      room_id,
      user_id,
      profiles!inner (
        id,
        username,
        avatar_url
      )
    `,
    )
    .in("room_id", dmRoomIds)
    .neq("user_id", user.id);

  if (!allMembers) return [];

  const { data: allMessages } = await supabase
    .from("messages")
    .select("id, room_id, content, created_at, user_id")
    .in("room_id", dmRoomIds)
    .order("created_at", { ascending: false });

  const lastReadMap = new Map<string, string>();
  dmMemberships.forEach((m: any) => {
    lastReadMap.set(m.room_id, m.last_read_at);
  });

  const lastMsgMap = new Map<string, any>();
  const unreadMap = new Map<string, number>();

  allMessages?.forEach((msg) => {
    if (!lastMsgMap.has(msg.room_id)) {
      lastMsgMap.set(msg.room_id, msg);
    }

    if (msg.user_id !== user.id) {
      const lastRead = lastReadMap.get(msg.room_id);
      if (lastRead && new Date(msg.created_at) > new Date(lastRead)) {
        unreadMap.set(msg.room_id, (unreadMap.get(msg.room_id) ?? 0) + 1);
      }
    }
  });

  const conversations: DMConversation[] = allMembers.map((m: any) => {
    const profile = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
    const lastMsg = lastMsgMap.get(m.room_id);

    return {
      roomId: m.room_id,
      otherUser: {
        id: profile.id,
        username: profile.username,
        avatar_url: profile.avatar_url,
      },
      lastMessage: lastMsg
        ? {
            content: lastMsg.content,
            created_at: lastMsg.created_at,
            isOwn: lastMsg.user_id === user.id,
          }
        : null,
      unreadCount: unreadMap.get(m.room_id) ?? 0,
    };
  });

  conversations.sort((a, b) => {
    if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
    if (a.unreadCount === 0 && b.unreadCount > 0) return 1;

    const aTime = a.lastMessage?.created_at ?? "0";
    const bTime = b.lastMessage?.created_at ?? "0";
    return bTime.localeCompare(aTime);
  });

  return conversations;
}

export async function searchUsers(query: string): Promise<UserSearchResult[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const trimmed = query.trim();
  if (trimmed.length < 1) return [];

  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, avatar_url")
    .ilike("username", `%${trimmed}%`)
    .neq("id", user.id)
    .limit(10);

  if (error || !data) return [];

  return data as UserSearchResult[];
}

export async function markAsRead(roomId: string): Promise<{
  success?: boolean;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("room_members")
    .update({ last_read_at: new Date().toISOString() })
    .eq("room_id", roomId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  return { success: true };
}
