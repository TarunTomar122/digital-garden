"use client";

import { useEffect, useRef, useState } from "react";

type LikeButtonProps = {
  id: string;
  type?: "writings" | "blog" | "post" | "project";
};

// Last known counts, so a revisit shows the number before the network answers.
const COUNTS_KEY = "like_counts";

function readJson(key: string): Record<string, unknown> {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

function writeJson(key: string, value: Record<string, unknown>) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage can be full or blocked; likes still work for this visit
  }
}

function rememberCount(cacheKey: string, count: number) {
  const counts = readJson(COUNTS_KEY);
  counts[cacheKey] = count;
  writeJson(COUNTS_KEY, counts);
}

export default function LikeButton({ id, type = "writings" }: LikeButtonProps) {
  const mapKey = `liked_${type}s`;
  const cacheKey = `${type}/${id}`;
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState<number | null>(null);
  const [pop, setPop] = useState(false);
  const timeoutId = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Local state first: instant, no network.
    setLiked(!!readJson(mapKey)[id]);
    const cached = readJson(COUNTS_KEY)[cacheKey];
    if (typeof cached === "number") setLikeCount(cached);

    const controller = new AbortController();
    fetch(`/api/likes?id=${encodeURIComponent(id)}&type=${encodeURIComponent(type)}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.likes !== "number") return;
        setLikeCount(data.likes);
        rememberCount(cacheKey, data.likes);
      })
      .catch(() => {
        // fail quietly — likes are decoration, not content
      });
    return () => controller.abort();
  }, [id, type, mapKey, cacheKey]);

  const handleLike = () => {
    const newLiked = !liked;

    const likedItems = readJson(mapKey);
    likedItems[id] = newLiked;
    writeJson(mapKey, likedItems);

    setLiked(newLiked);
    setLikeCount((prev) => {
      const next = Math.max(0, (prev ?? 0) + (newLiked ? 1 : -1));
      rememberCount(cacheKey, next);
      return next;
    });
    if (newLiked) {
      setPop(true);
      window.setTimeout(() => setPop(false), 400);
    }

    if (timeoutId.current) clearTimeout(timeoutId.current);
    timeoutId.current = setTimeout(async () => {
      try {
        const response = await fetch("/api/likes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id,
            type,
            action: newLiked ? "like" : "unlike",
          }),
        });
        if (response.ok) {
          const data = await response.json();
          if (typeof data.likes === "number") {
            setLikeCount(data.likes);
            rememberCount(cacheKey, data.likes);
          }
        }
      } catch {
        // keep the optimistic state; next page load will resync
      }
    }, 500);
  };

  return (
    <button
      onClick={handleLike}
      className={`like-btn${liked ? " liked" : ""}`}
      aria-label={liked ? "Unlike" : "Like"}
      aria-pressed={liked}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        className={pop ? "like-pop" : undefined}
        width="15"
        height="15"
        strokeWidth={liked ? 0 : 1.5}
      >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
      <span className="like-count" data-ready={likeCount !== null}>
        {likeCount ?? 0}
      </span>
    </button>
  );
}
