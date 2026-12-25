"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      disabled={loggingOut}
      className="text-sm font-medium text-gray-600 hover:text-red-600 transition px-3 py-2 disabled:opacity-50"
    >
      {loggingOut ? "Keluar..." : "Logout"}
    </button>
  );
}
