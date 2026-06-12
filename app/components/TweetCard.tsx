"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/apiClient";
import { Avatar } from "./Avatar";

export type Tweet = {
  id: string;
  content: string;
  createdAt: string;
  authorId: string;
  author?: { id: string; username: string };
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d`;
  return new Date(iso).toLocaleDateString();
}

export function TweetCard({
  tweet,
  currentUserId,
  onChanged,
}: {
  tweet: Tweet;
  currentUserId?: string;
  onChanged?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(tweet.content);
  const [busy, setBusy] = useState(false);
  const author = tweet.author ?? { id: tweet.authorId, username: "user" };
  const isOwner = currentUserId === author.id;

  async function save() {
    setBusy(true);
    try {
      await api(`/api/tweets/${tweet.id}`, {
        method: "PATCH",
        body: JSON.stringify({ content: draft }),
      });
      setEditing(false);
      onChanged?.();
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this post?")) return;
    setBusy(true);
    try {
      await api(`/api/tweets/${tweet.id}`, { method: "DELETE" });
      onChanged?.();
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="tweet">
      <Link href={`/users/${author.id}`}>
        <Avatar name={author.username} />
      </Link>
      <div className="tweet-body">
        <div className="tweet-head">
          <Link href={`/users/${author.id}`} className="tweet-name">
            {author.username}
          </Link>
          <span className="tweet-handle">@{author.username}</span>
          <span className="tweet-time">· {timeAgo(tweet.createdAt)}</span>
        </div>

        {editing ? (
          <div>
            <textarea
              className="composer-edit"
              value={draft}
              maxLength={280}
              onChange={(e) => setDraft(e.target.value)}
              style={{
                width: "100%",
                background: "transparent",
                color: "var(--text)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: 8,
                fontSize: 15,
                fontFamily: "inherit",
                marginTop: 6,
              }}
            />
            <div className="composer-actions">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setEditing(false);
                  setDraft(tweet.content);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-sm"
                disabled={busy || !draft.trim()}
                onClick={save}
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="tweet-content">{tweet.content}</p>
        )}

        {isOwner && !editing && (
          <div className="tweet-actions">
            <button
              className="tweet-action"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
            <button className="tweet-action danger" onClick={remove}>
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
