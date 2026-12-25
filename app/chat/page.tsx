import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ChatEmptyState from "@/components/chat/ChatEmptyState";
import { listMyDMs } from "@/lib/actions/dm";

export default async function ChatIndexPage() {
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

  // Ambil daftar DM untuk sidebar (tapi tidak auto-redirect)
  const conversations = await listMyDMs();

  return (
    <ChatEmptyState
      conversations={conversations}
      currentUserId={user.id}
      currentUsername={profile?.username ?? user.email ?? "User"}
    />
  );
}
