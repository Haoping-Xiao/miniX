"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/apiClient";

export function FollowButton({
  targetId,
  initialFollowing,
  onToggle,
}: {
  targetId: string;
  initialFollowing: boolean;
  onToggle?: (following: boolean) => void;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);

  // 父组件异步拿到关注状态后会更新 initialFollowing，这里同步进来，
  // 避免按钮挂载时拿到的还是初始的 false。
  useEffect(() => {
    setFollowing(initialFollowing);
  }, [initialFollowing]);

  async function toggle() {
    setBusy(true);
    const next = !following;
    try {
      await api(`/api/users/${targetId}/follow`, {
        method: next ? "POST" : "DELETE",
      });
      setFollowing(next);
      onToggle?.(next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className={`btn btn-sm ${following ? "btn-outline btn-following" : ""}`}
      disabled={busy}
      onClick={toggle}
    >
      {following ? <span className="follow-label" /> : "Follow"}
    </button>
  );
}
