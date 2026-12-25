import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let username: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single();
    username = profile?.username ?? user.email ?? null;
  }

  return (
    <main className="min-h-dvh bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col">
      {/* Navbar */}
      <nav className="px-4 sm:px-6 py-4 flex items-center justify-between max-w-6xl w-full mx-auto gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
            N
          </div>
          <span className="font-bold text-base sm:text-lg text-gray-900 truncate">
            Nonymous
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {user ? (
            <>
              <span className="text-sm text-gray-600 hidden sm:inline truncate max-w-[140px]">
                Hai, <span className="font-medium">{username}</span>
              </span>
              <LogoutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium text-gray-700 hover:text-blue-600 transition px-3 py-2"
            >
              Login
            </Link>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-3xl w-full text-center">
          <p className="text-sm sm:text-base lg:text-lg text-gray-500 max-w-xl mx-auto mb-8 sm:mb-10 leading-relaxed">
            Nonymous adalah aplikasi chat pribadi dengan pesan instan, indikator
            mengetik, dan status online — semua dalam satu tempat.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {user ? (
              <Link
                href="/chat"
                className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-medium rounded-full hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 text-center"
              >
                Buka Chat →
              </Link>
            ) : (
              <Link
                href="/login"
                className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-medium rounded-full hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 text-center"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-gray-400 px-4">
        © Nonymous · Dibuat dengan Next.js + Supabase
      </footer>
    </main>
  );
}
