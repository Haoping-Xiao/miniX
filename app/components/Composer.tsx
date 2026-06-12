"use client";

import { useState } from "react";
import { api, getStoredUser } from "@/lib/apiClient";
import { Avatar } from "./Avatar";

const MAX = 280;

export function Composer({ onPosted }: { onPosted?: () => void }) {
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const user = getStoredUser();
  const remaining = MAX - content.length;

  async function post() {
    if (!content.trim()) return;
    setBusy(true);
    try {
      await api("/api/tweets", {
        method: "POST",
        body: JSON.stringify({ content }),
      });
      setContent("");
      onPosted?.();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="composer">
      <Avatar name={user?.username ?? "?"} />
      <div style={{ flex: 1 }}>
        <textarea
          placeholder="What is happening?!"
          value={content}
          maxLength={MAX}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="composer-actions">
          <span className="char-count">{remaining}</span>
          <button
            className="btn"
            disabled={busy || !content.trim()}
            onClick={post}
          >
            Post
          </button>
        </div>
      </div>
    </div>
  );
}
