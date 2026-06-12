"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "./components/Shell";
import { Composer } from "./components/Composer";
import { TweetCard, type Tweet } from "./components/TweetCard";
import { api, getStoredUser } from "@/lib/apiClient";

export default function HomePage() {
  const [feed, setFeed] = useState<Tweet[] | null>(null);
  const me = getStoredUser();

  const load = useCallback(async () => {
    try {
      const data = await api<Tweet[]>("/api/feed");
      setFeed(data);
    } catch {
      setFeed([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Shell title="Home">
      <Composer onPosted={load} />
      {feed === null ? (
        <div className="spinner">Loading feed…</div>
      ) : feed.length === 0 ? (
        <div className="empty">
          Your timeline is empty.
          <br />
          <Link href="/search" className="link">
            Find people to follow
          </Link>{" "}
          to see their posts here.
        </div>
      ) : (
        feed.map((t) => (
          <TweetCard
            key={t.id}
            tweet={t}
            currentUserId={me?.id}
            onChanged={load}
          />
        ))
      )}
    </Shell>
  );
}
