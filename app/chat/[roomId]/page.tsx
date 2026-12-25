import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RoomView from "@/components/chat/RoomView";
import { listMyDMs } from "@/lib/actions/dm";

type Props = {
  params: Promise<{ roomId: string }>;
};

export default async function RoomPage({ params }: Props) {
  const { roomId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .single();

  const { data: membership } = await supabase
    .from("room_members")
    .select("room_id")
    .eq("room_id", roomId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) notFound();

  const { data: otherMembers } = await supabase
    .from("room_members")
    .select(
      `
      user_id,
      profiles!inner ( id, username )
    `,
    )
    .eq("room_id", roomId)
    .neq("user_id", user.id)
    .limit(1);

  const otherProfile = otherMembers?.[0]?.profiles;
  const otherUser = Array.isArray(otherProfile)
    ? otherProfile[0]
    : otherProfile;

  if (!otherUser) notFound();

  const { data: rawMessages } = await supabase
    .from("messages")
    .select(
      `
      id,
      content,
      created_at,
      user_id,
      profiles ( username, avatar_url )
    `,
    )
    .eq("room_id", roomId)
    .order("created_at", { ascending: true })
    .limit(100);

  const messages = (rawMessages ?? []).map((m) => ({
    id: m.id,
    content: m.content,
    created_at: m.created_at,
    user_id: m.user_id,
    profiles: Array.isArray(m.profiles) ? (m.profiles[0] ?? null) : m.profiles,
  }));

  const conversations = await listMyDMs();

  return (
    <RoomView
      roomId={roomId}
      conversations={conversations}
      messages={messages}
      currentUserId={user.id}
      currentUsername={profile?.username ?? user.email ?? "User"}
      otherUser={{
        id: otherUser.id,
        username: otherUser.username,
      }}
    />
  );
}
