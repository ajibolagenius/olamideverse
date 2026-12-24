"use client";

import {
  ArrowBendUpLeft,
  Flag,
  PaperPlaneTilt,
  Trash,
} from "@phosphor-icons/react";
import { useState } from "react";
import { useFan } from "@/lib/fanzone/useFan";
import {
  postComment,
  deleteComment,
  reportComment,
} from "@/lib/fanzone/mutations";
import type { CommentRow } from "@/lib/fanzone/queries";
import { notify } from "@/lib/feedback";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import HandlePicker from "./HandlePicker";

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function countAll(comments: CommentRow[]): number {
  return comments.reduce((total, c) => total + 1 + c.replies.length, 0);
}

function removeFromTree(comments: CommentRow[], id: string): CommentRow[] {
  return comments
    .filter((c) => c.id !== id)
    .map((c) =>
      c.replies.some((r) => r.id === id)
        ? { ...c, replies: c.replies.filter((r) => r.id !== id) }
        : c,
    );
}

export default function CommentBox({
  threadId,
  threadLabel,
  initialComments,
}: {
  threadId: string;
  threadLabel: string;
  initialComments: CommentRow[];
}) {
  const fanState = useFan();
  const [comments, setComments] = useState(initialComments);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reported, setReported] = useState<Record<string, boolean>>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [replyPosting, setReplyPosting] = useState(false);

  const submit = async () => {
    const body = draft.trim();
    if (!body || !fanState.fan) return;
    setPosting(true);
    setError(null);
    try {
      const row = await postComment(threadId, body);
      setComments((c) => [
        {
          id: row.id,
          body,
          created_at: row.created_at,
          fan_id: fanState.fan!.id,
          parent_id: null,
          fan: { handle: fanState.fan!.handle },
          replies: [],
        },
        ...c,
      ]);
      setDraft("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn't post.";
      setError(message);
      notify.error(message);
    }
    setPosting(false);
  };

  const submitReply = async (parentId: string) => {
    const body = replyDraft.trim();
    if (!body || !fanState.fan) return;
    setReplyPosting(true);
    setError(null);
    try {
      const row = await postComment(threadId, body, parentId);
      setComments((c) =>
        c.map((comment) =>
          comment.id === parentId
            ? {
                ...comment,
                replies: [
                  ...comment.replies,
                  {
                    id: row.id,
                    body,
                    created_at: row.created_at,
                    fan_id: fanState.fan!.id,
                    parent_id: parentId,
                    fan: { handle: fanState.fan!.handle },
                    replies: [],
                  },
                ],
              }
            : comment,
        ),
      );
      setReplyDraft("");
      setReplyingTo(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn't post reply.";
      setError(message);
      notify.error(message);
    }
    setReplyPosting(false);
  };

  const remove = async (id: string) => {
    const previous = comments;
    setComments((c) => removeFromTree(c, id));
    setError(null);
    try {
      await deleteComment(id);
    } catch (err) {
      setComments(previous);
      const message = err instanceof Error ? err.message : "Couldn't delete.";
      setError(message);
      notify.error(message);
    }
  };

  const report = async (id: string) => {
    if (!fanState.fan || reported[id]) return;
    setError(null);
    try {
      await reportComment(id, "Flagged from comment thread");
      setReported((r) => ({ ...r, [id]: true }));
      notify.success("Comment reported");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn't report.";
      setError(message);
      notify.error(message);
    }
  };

  const renderActions = (comment: CommentRow, canReply: boolean) => (
    <div className="mt-1 flex gap-3">
      {canReply && fanState.fan ? (
        <button
          type="button"
          onClick={() =>
            setReplyingTo(replyingTo === comment.id ? null : comment.id)
          }
          className="ov-icon-inline text-xs font-bold uppercase text-studio-muted hover:text-danfo"
        >
          <ArrowBendUpLeft className="ov-icon" size={12} weight={OV_ICON_WEIGHT} aria-hidden />
          Reply
        </button>
      ) : null}
      {fanState.fan?.id === comment.fan_id ? (
        <button
          type="button"
          onClick={() => remove(comment.id)}
          className="ov-icon-inline text-xs font-bold uppercase text-studio-muted hover:text-oxide"
        >
          <Trash className="ov-icon" size={12} weight={OV_ICON_WEIGHT} aria-hidden />
          Delete
        </button>
      ) : fanState.fan ? (
        <button
          type="button"
          onClick={() => report(comment.id)}
          disabled={reported[comment.id]}
          className="ov-icon-inline text-xs font-bold uppercase text-studio-muted hover:text-oxide disabled:opacity-50"
        >
          <Flag className="ov-icon" size={12} weight={OV_ICON_WEIGHT} aria-hidden />
          {reported[comment.id] ? "Reported" : "Report"}
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="border border-studio-ink bg-white">
      <div className="flex items-center justify-between border-b border-studio-ink bg-studio-ink px-5 py-2.5 text-studio-paper">
        <h3 className="font-display text-lg">{threadLabel}</h3>
        <span className="text-xs tracking-[0.05em] uppercase text-studio-muted">
          {countAll(comments)} {countAll(comments) === 1 ? "comment" : "comments"}
        </span>
      </div>

      <div className="p-5">
        {error ? (
          <p role="alert" className="mb-3 text-sm text-oxide">
            {error}
          </p>
        ) : null}

        {fanState.fan ? (
          <div className="mb-5 flex gap-2.5">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
              aria-label={`Comment on ${threadLabel} as ${fanState.fan.handle}`}
              placeholder={`Comment as ${fanState.fan.handle}…`}
              maxLength={2000}
              className="flex-1 border border-studio-ink px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={submit}
              disabled={posting || !draft.trim()}
              className="ov-btn ov-btn-danfo ov-icon-inline px-4 py-2 text-sm disabled:opacity-50"
            >
              <PaperPlaneTilt className="ov-icon" size={14} weight={OV_ICON_WEIGHT} aria-hidden />
              Post
            </button>
          </div>
        ) : (
          <div className="mb-5">
            <HandlePicker fanState={fanState} />
          </div>
        )}

        {comments.length === 0 ? (
          <p className="text-sm text-studio-muted">
            No comments yet — be the first to say something.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {comments.map((comment) => (
              <li key={comment.id} className="border-t-2 border-studio-ink pt-3 first:border-t-0 first:pt-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-bold">{comment.fan?.handle ?? "A fan"}</span>
                  <span className="text-xs text-studio-muted">{timeAgo(comment.created_at)}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed">{comment.body}</p>
                {renderActions(comment, true)}

                {replyingTo === comment.id ? (
                  <div className="mt-3 ml-4 flex gap-2 border-l-2 border-studio-ink/20 pl-4">
                    <input
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") submitReply(comment.id);
                      }}
                      aria-label={`Reply to ${comment.fan?.handle ?? "a fan"}`}
                      placeholder={`Reply as ${fanState.fan?.handle ?? ""}…`}
                      maxLength={2000}
                      className="flex-1 border border-studio-ink px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => submitReply(comment.id)}
                      disabled={replyPosting || !replyDraft.trim()}
                      className="ov-btn ov-btn-danfo px-3 py-1.5 text-xs disabled:opacity-50"
                    >
                      Reply
                    </button>
                  </div>
                ) : null}

                {comment.replies.length > 0 ? (
                  <ul className="mt-3 ml-4 flex flex-col gap-3 border-l-2 border-studio-ink/20 pl-4">
                    {comment.replies.map((reply) => (
                      <li key={reply.id}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm font-bold">
                            {reply.fan?.handle ?? "A fan"}
                          </span>
                          <span className="text-xs text-studio-muted">
                            {timeAgo(reply.created_at)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">{reply.body}</p>
                        {renderActions(reply, false)}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
