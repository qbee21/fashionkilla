"use client";

import { useState, useTransition } from "react";
import { Heart, MessageCircle, Send, Trash2 } from "lucide-react";
import { createComment, deletePost, getPostComments, togglePostLike } from "../social-actions";
import type { FeedComment } from "../queries";
import { useLocale } from "@/features/i18n/provider";

type PostActionsProps = {
  postId: string;
  initialLiked: boolean;
  initialLikeCount: number;
  initialCommentCount: number;
  isOwner: boolean;
  initialComments: FeedComment[];
};

export function PostActions({ postId, initialLiked, initialLikeCount, initialCommentCount, isOwner, initialComments }: PostActionsProps) {
  const { dictionary } = useLocale();
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [commentCount, setCommentCount] = useState(initialCommentCount);
  const [comments, setComments] = useState(initialComments);
  const [commentsLoaded, setCommentsLoaded] = useState(initialComments.length > 0 || initialCommentCount === 0);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentBody, setCommentBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleLike() {
    const next = !liked;
    const previousCount = likeCount;
    setError(null);
    setLiked(next);
    setLikeCount(Math.max(0, previousCount + (next ? 1 : -1)));
    startTransition(async () => {
      const result = await togglePostLike(postId, next);
      if (result.error) {
        setLiked(!next);
        setLikeCount(previousCount);
        setError(result.error);
      }
    });
  }

  function handleComment() {
    if (!commentBody.trim()) { setCommentOpen(true); return; }
    const body = commentBody;
    setError(null);
    startTransition(async () => {
      const result = await createComment(postId, body);
      if (result.error) { setError(result.error); return; }
      if (result.comment) {
        const newComment = result.comment;
        setComments((current) => [...current, { id: newComment.id, body: newComment.body, createdAt: newComment.createdAt, author: dictionary.posts.you }]);
        setCommentCount((current) => current + 1);
        setCommentsLoaded(true);
      }
      setCommentBody("");
      setCommentOpen(true);
    });
  }

  function handleCommentToggle() {
    const nextOpen = !commentOpen;
    setCommentOpen(nextOpen);
    if (nextOpen) setError(null);
    if (!nextOpen || commentsLoaded || commentsLoading) return;
    setCommentsLoading(true);
    startTransition(async () => {
      const result = await getPostComments(postId);
      setCommentsLoading(false);
      if (result.error) {
        setError(result.error);
        return;
      }
      setComments(result.comments ?? []);
      setCommentsLoaded(true);
    });
  }

  function handleDelete() {
    if (!window.confirm(dictionary.posts.deleteConfirm)) return;
    setError(null);
    startTransition(async () => {
      const result = await deletePost(postId);
      if (result.error) setError(result.error);
      else window.location.reload();
    });
  }

  return <div className="mt-2 border-t border-line/70 pt-2">
    <div className="flex items-center gap-0.5">
      <button type="button" onClick={handleLike} disabled={pending} aria-label={liked ? dictionary.posts.unlike : dictionary.posts.like} title={liked ? dictionary.posts.unlike : dictionary.posts.like} className={`inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold transition-colors ${liked ? "bg-accent-secondary text-accent" : "text-muted-ink hover:bg-canvas hover:text-ink"}`}><Heart size={16} fill={liked ? "currentColor" : "none"} aria-hidden="true" /><span aria-hidden="true">{likeCount}</span></button>
      <button type="button" onClick={handleCommentToggle} aria-expanded={commentOpen} aria-label={dictionary.posts.openComments} title={dictionary.posts.comments} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-muted-ink transition-colors hover:bg-canvas hover:text-ink"><MessageCircle size={16} aria-hidden="true" /><span aria-hidden="true">{commentCount}</span></button>
      {isOwner ? <button type="button" onClick={handleDelete} disabled={pending} aria-label={dictionary.posts.delete} title={dictionary.posts.delete} className="ml-auto inline-flex size-8 items-center justify-center rounded-lg text-muted-ink transition-colors hover:bg-accent-secondary hover:text-danger"><Trash2 size={16} aria-hidden="true" /></button> : null}
    </div>
    {commentOpen ? <div className="mt-2 space-y-2" aria-busy={commentsLoading}>
      {commentsLoading ? <p className="text-xs text-muted-ink">{dictionary.posts.loadingComments}</p> : comments.length ? <div className="space-y-1.5">{comments.map((comment) => <p key={comment.id} className="text-xs leading-4 text-muted-ink"><span className="font-semibold text-ink">@{comment.author}</span> {comment.body}</p>)}</div> : <p className="text-xs text-muted-ink">{dictionary.posts.noComments}</p>}
      <div className="flex items-center gap-2 rounded-lg bg-canvas p-1"><input value={commentBody} onChange={(event) => setCommentBody(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") handleComment(); }} className="min-w-0 flex-1 bg-transparent px-2 text-xs text-ink outline-none placeholder:text-muted-ink" placeholder={dictionary.posts.addComment} aria-label={dictionary.posts.comment} /><button type="button" onClick={handleComment} disabled={pending || !commentBody.trim()} aria-label={dictionary.posts.sendComment} title={dictionary.posts.sendComment} className="flex size-7 items-center justify-center rounded-md bg-ink text-inverse-text disabled:opacity-40"><Send size={13} aria-hidden="true" /></button></div>
    </div> : null}
    {error ? <p role="alert" className="mt-1.5 text-xs text-danger">{error}</p> : null}
  </div>;
}
