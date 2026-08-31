"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { BookCover } from "@/components/BookCover";
import { Spinner } from "@/components/Spinner";
import { Stars } from "@/components/Stars";
import { formatFeedDate } from "@/lib/format";
import { withAt } from "@/lib/handle";
import { useStore } from "@/lib/store";
import type { ApiComment, ApiReview } from "@/lib/types";
import { apiErrorMessage } from "@/lib/apiError";

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5s-7.2-4.5-9.7-8.3C.4 9.2 2.2 5.5 5.8 5.5c2.1 0 3.4 1.1 4.2 2.3.8-1.2 2.1-2.3 4.2-2.3 3.6 0 5.4 3.7 3.5 6.7-2.5 3.8-9.7 8.3-9.7 8.3z" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5c0 4.2-4 7.5-9 7.5-1.1 0-2.2-.16-3.2-.46L3 20l1.6-3.8C3.6 14.9 3 13.3 3 11.5 3 7.3 7 4 12 4s9 3.3 9 7.5z" />
    </svg>
  );
}

/** Post do feed em formato timeline: curtir, comentar e thread inline (dados reais da API). */
export function FeedPost({ review }: { review: ApiReview }) {
  const showToast = useStore((s) => s.showToast);
  const myUsername = useStore((s) => s.user.username);

  const [liked, setLiked] = useState(review.likedByMe);
  const [likeCount, setLikeCount] = useState(review.likes);
  const [likeBusy, setLikeBusy] = useState(false);

  const [threadOpen, setThreadOpen] = useState(false);
  const [comments, setComments] = useState<ApiComment[] | null>(null);
  const [commentCount, setCommentCount] = useState(review.comments);
  const [loadingComments, setLoadingComments] = useState(false);
  const [draft, setDraft] = useState("");
  const [publishing, setPublishing] = useState(false);

  const authorHandle = withAt(review.user.username);
  const book = review.book;

  async function toggleLike() {
    if (likeBusy) return;
    setLikeBusy(true);
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => c + (next ? 1 : -1));
    try {
      const res = await fetch(`/api/reviews/${review.id}/like`, { method: next ? "POST" : "DELETE" });
      if (!res.ok) throw new Error();
    } catch {
      setLiked(!next);
      setLikeCount((c) => c + (next ? -1 : 1));
    } finally {
      setLikeBusy(false);
    }
  }

  async function openThread() {
    const opening = !threadOpen;
    setThreadOpen(opening);
    if (opening && comments === null) {
      setLoadingComments(true);
      try {
        const res = await fetch(`/api/reviews/${review.id}/comments`);
        if (res.ok) {
          const data = await res.json();
          setComments(data.items);
        }
      } finally {
        setLoadingComments(false);
      }
    }
  }

  async function publishComment() {
    const text = draft.trim();
    if (!text || publishing) return;
    setDraft("");
    setPublishing(true);
    try {
      const res = await fetch(`/api/reviews/${review.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) {
        showToast(await apiErrorMessage(res, "Não foi possível comentar"));
        return;
      }
      const comment: ApiComment = await res.json();
      setComments((current) => [...(current ?? []), comment]);
      setCommentCount((c) => c + 1);
      showToast("Comentário publicado!");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <article className="border-b border-line py-4">
      <div className="flex gap-3">
        <Link href={`/u/${review.user.username}`} aria-label={authorHandle} className="tap rounded-full">
          <Avatar user={authorHandle} avatarIndex={review.user.avatar} avatarUrl={review.user.avatarUrl} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug">
            <Link href={`/u/${review.user.username}`} className="font-bold hover:text-foil">
              {authorHandle}
            </Link>{" "}
            <span className="text-paperMuted">avaliou</span>{" "}
            <Link
              href={`/book/${book.id}`}
              className="font-display font-bold italic hover:text-foil"
            >
              {book.title}
            </Link>{" "}
            <span className="text-paperDim">·</span>{" "}
            <Stars rating={review.rating} className="text-xs" />
          </p>
          <Link
            href={`/review/${review.id}`}
            className="mt-1.5 flex min-h-tap flex-col justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foil focus-visible:ring-offset-2 focus-visible:ring-offset-leather"
          >
            {review.title && (
              <span className="block font-display text-base font-bold leading-snug text-paper">
                {review.title}
              </span>
            )}
            <span className="mt-0.5 block text-sm text-paperMuted line-clamp-3 hover:text-paper/90">
              {review.text}
            </span>
          </Link>

          <div className="mt-1 flex items-center gap-3 text-xs text-paperMuted">
            <button
              type="button"
              onClick={toggleLike}
              aria-pressed={liked}
              aria-label={liked ? "Remover curtida" : "Curtir review"}
              className={`flex min-h-tap items-center gap-1.5 rounded-full px-2 transition-colors ${
                liked ? "text-ribbonText" : "hover:text-paper"
              }`}
            >
              <HeartIcon filled={liked} />
              {likeCount}
            </button>
            <button
              type="button"
              onClick={openThread}
              aria-expanded={threadOpen}
              className="flex min-h-tap items-center gap-1.5 rounded-full px-2 transition-colors hover:text-paper"
            >
              <CommentIcon />
              {commentCount}
            </button>
            <span className="ml-auto">{formatFeedDate(new Date(review.createdAt))}</span>
          </div>
        </div>
        <Link href={`/book/${book.id}`} aria-label={book.title} className="self-start rounded-md">
          <BookCover book={book} width={48} />
        </Link>
      </div>

      {threadOpen && (
        <div className="ml-12 mt-3 flex flex-col gap-3">
          {loadingComments && (
            <div className="flex justify-center py-2">
              <Spinner size={16} className="text-paperMuted" label="Carregando comentários" />
            </div>
          )}
          {comments?.map((comment) => {
            const handle = withAt(comment.user.username);
            return (
              <div key={comment.id} className="flex gap-2.5">
                <Link href={`/u/${comment.user.username}`} aria-label={handle}>
                  <Avatar
                    user={handle}
                    avatarIndex={comment.user.avatar}
                    avatarUrl={comment.user.avatarUrl}
                    size={26}
                  />
                </Link>
                <p className="min-w-0 text-sm text-paperMuted">
                  <Link
                    href={`/u/${comment.user.username}`}
                    className="font-bold text-paper hover:text-foil"
                  >
                    {handle}
                  </Link>{" "}
                  {comment.text}
                </p>
              </div>
            );
          })}
          <div className="flex items-center gap-2">
            <Avatar user={withAt(myUsername)} size={26} />
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") publishComment();
              }}
              placeholder="Adicione um comentário…"
              aria-label="Escrever comentário"
              className="min-w-0 flex-1 rounded-full border border-line bg-card px-4 py-2 text-sm text-paper"
            />
            <button
              type="button"
              onClick={publishComment}
              disabled={!draft.trim() || publishing}
              className="flex items-center justify-center rounded-full bg-foil px-3.5 py-2 text-xs font-bold text-leather disabled:opacity-40"
            >
              {publishing ? <Spinner size={14} className="text-leather" /> : "Publicar"}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
