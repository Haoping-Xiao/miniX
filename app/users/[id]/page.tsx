"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Shell } from "../../components/Shell";
import { Avatar } from "../../components/Avatar";
import { FollowButton } from "../../components/FollowButton";
import { TweetCard, type Tweet } from "../../components/TweetCard";
import { api, getStoredUser, type SessionUser } from "@/lib/apiClient";

type Profile = { id: string; username: string; createdAt: string };
type U = { id: string; username: string };

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const me = getStoredUser() as SessionUser | null;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const isMe = me?.id === id;

  const load = useCallback(async () => {
    try {
      const [p, t] = await Promise.all([
        api<Profile>(`/api/users/${id}`),
        api<Tweet[]>(`/api/users/${id}/tweets`),
      ]);
      setProfile(p);
      setTweets(t);
      if (me && !isMe) {
        const following = await api<U[]>(`/api/users/${me.id}/following`);
        setIsFollowing(following.some((u) => u.id === id));
      }
    } catch {
      setNotFound(true);
    }
  }, [id, me, isMe]);

  useEffect(() => {
    load();
  }, [load]);

  if (notFound) {
    return (
      <Shell title="Profile" showBack>
        <div className="empty">This account doesn’t exist.</div>
      </Shell>
    );
  }

  if (!profile) {
    return (
      <Shell title="Profile" showBack>
        <div className="spinner">Loading…</div>
      </Shell>
    );
  }

  return (
    <Shell title={profile.username} showBack>
      <div className="profile-banner" />
      <div className="profile-head">
        <div className="profile-avatar-row">
          <Avatar name={profile.username} large />
          {!isMe && me && (
            <FollowButton
              targetId={profile.id}
              initialFollowing={isFollowing}
            />
          )}
        </div>
        <div className="profile-name">{profile.username}</div>
        <div className="tweet-handle">@{profile.username}</div>
        <div className="profile-meta">
          <span>
            📅 Joined{" "}
            {new Date(profile.createdAt).toLocaleDateString(undefined, {
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {tweets.length === 0 ? (
        <div className="empty">
          {isMe ? "You haven’t posted yet." : "No posts yet."}
        </div>
      ) : (
        tweets.map((t) => (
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
