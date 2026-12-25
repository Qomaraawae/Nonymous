"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { searchUsers, createDM, type UserSearchResult } from "@/lib/actions/dm";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function NewChatModal({ open, onClose }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const timer = setTimeout(async () => {
      if (query.trim().length === 0) {
        setResults([]);
        return;
      }
      setSearching(true);
      try {
        const users = await searchUsers(query);
        setResults(users);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, open]);

  const handleSelect = async (user: UserSearchResult) => {
    setCreating(user.id);
    try {
      const result = await createDM(user.id);
      if (result.error) {
        alert("Gagal bikin chat: " + result.error);
        return;
      }
      if (result.roomId) {
        onClose();
        router.push(`/chat/${result.roomId}`);
        router.refresh();
      }
    } finally {
      setCreating(null);
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Chat Baru</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-4 border-b border-gray-100">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari username..."
            className="w-full px-4 py-2.5 bg-gray-100 border border-transparent rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
          />
        </div>

        <div className="max-h-80 overflow-y-auto">
          {query.trim().length === 0 && (
            <div className="p-8 text-center text-xs text-gray-400">
              Ketik username untuk mulai mencari
            </div>
          )}

          {searching && (
            <div className="p-4 text-center text-xs text-gray-400">
              Mencari...
            </div>
          )}

          {!searching && query.trim().length > 0 && results.length === 0 && (
            <div className="p-8 text-center text-xs text-gray-400">
              Tidak ada user dengan username "{query}"
            </div>
          )}

          {results.map((user) => (
            <button
              key={user.id}
              onClick={() => handleSelect(user)}
              disabled={creating === user.id}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition text-left disabled:opacity-50"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-sm font-semibold shrink-0">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.username}
                </p>
              </div>
              {creating === user.id && (
                <span className="text-xs text-gray-400">Membuka...</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
