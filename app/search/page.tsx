"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "../components/Shell";
import { Avatar } from "../components/Avatar";
import { FollowButton } from "../components/FollowButton";
import { api, getStoredUser, type SessionUser } from "@/lib/apiClient";

type U = { id: string; username: string };

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<U[]>([]);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const me = getStoredUser() as SessionUser | null;

  const loadFollowing = useCallback(async () => {
    if (!me) return;
    const list = await api<U[]>(`/api/users/${me.id}/following`);
    setFollowingIds(new Set(list.map((u) => u.id)));
  }, [me]);

  useEffect(() => {
    loadFollowing();
  }, [loadFollowing]);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (!q.trim()) {
        setResults([]);
        return;
      }
      const data = await api<U[]>(`/api/users?q=${encodeURIComponent(q)}`);
      setResults(data.filter((u) => u.id !== me?.id));
    }, 250);
    return () => clearTimeout(t);
  }, [q, me?.id]);

  return (
    <Shell title="Explore">
      <div style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>
        <input
          className="search-input"
          placeholder="Search people by username"
          value={q}
          autoFocus
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {q.trim() && results.length === 0 ? (
        <div className="empty">No users found for “{q}”.</div>
      ) : (
        results.map((u) => (
          <div key={u.id} className="user-row">
            <Link href={`/users/${u.id}`}>
              <Avatar name={u.username} />
            </Link>
            <Link href={`/users/${u.id}`} className="grow">
              <div className="tweet-name">{u.username}</div>
              <div className="tweet-handle">@{u.username}</div>
            </Link>
            <FollowButton
              targetId={u.id}
              initialFollowing={followingIds.has(u.id)}
            />
          </div>
        ))
      )}

      {!q.trim() && (
        <div className="empty">Search for people to follow.</div>
      )}
    </Shell>
  );
}
