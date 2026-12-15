import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { PageHeader, EmptyState, Reveal } from "@/components/site/primitives";
import { Users, CalendarDays, User, MessageCircle } from "lucide-react";
import { resolveChurchImageUrl, dateParts } from "@/lib/content";
import {
  REACTION_EMOJIS,
  togglePostReaction,
  submitPostComment,
} from "@/lib/engagement.functions";
import type { Database } from "@/integrations/supabase/types";

type CommunityPost = Database["public"]["Tables"]["community_posts"]["Row"];
type PostComment = Pick<
  Database["public"]["Tables"]["post_comments"]["Row"],
  "id" | "post_id" | "author" | "body" | "created_at"
>;

export const Route = createFileRoute("/community-posts")({
  head: () => pageMeta("communityPosts.title", "communityPosts.subtitle"),
  component: Page,
});

const TOKEN_KEY = "mkc-visitor-token";
const MY_REACTIONS_KEY = "mkc-my-reactions";

function readVisitorToken(): string {
  try {
    const existing = window.localStorage.getItem(TOKEN_KEY);
    if (existing) return existing;
    const token =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID().replaceAll("-", "")
        : `t${Date.now()}${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch {
    return `t${Date.now()}${Math.random().toString(36).slice(2)}`;
  }
}

function readMyReactions(): Record<string, string> {
  try {
    return JSON.parse(window.localStorage.getItem(MY_REACTIONS_KEY) ?? "{}") as Record<
      string,
      string
    >;
  } catch {
    return {};
  }
}

function writeMyReactions(map: Record<string, string>) {
  try {
    window.localStorage.setItem(MY_REACTIONS_KEY, JSON.stringify(map));
  } catch {
    // Private mode: reactions last for this visit only.
  }
}

/** Emoji reaction buttons + comment thread for one community post. */
function PostEngagement({
  postId,
  initialCounts,
  initialComments,
  initialMyEmoji,
}: {
  postId: string;
  initialCounts: Record<string, number>;
  initialComments: PostComment[];
  initialMyEmoji: string | null;
}) {
  const { t, lang, formatDate } = useI18n();
  const queryClient = useQueryClient();
  const toggleReaction = useServerFn(togglePostReaction);
  const sendComment = useServerFn(submitPostComment);
  const [counts, setCounts] = useState<Record<string, number>>(initialCounts);
  const [myEmoji, setMyEmoji] = useState<string | null>(initialMyEmoji);
  const [comments, setComments] = useState<PostComment[]>(initialComments);
  const [showComments, setShowComments] = useState(false);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  const totalReactions = useMemo(
    () => Object.values(counts).reduce((sum, count) => sum + count, 0),
    [counts],
  );

  async function react(emoji: (typeof REACTION_EMOJIS)[number]) {
    const nextEmoji = myEmoji === emoji ? null : emoji;
    const before = { counts, myEmoji };
    const nextCounts = { ...counts };
    if (myEmoji) nextCounts[myEmoji] = Math.max(0, (nextCounts[myEmoji] ?? 1) - 1);
    if (nextEmoji) nextCounts[nextEmoji] = (nextCounts[nextEmoji] ?? 0) + 1;
    setCounts(nextCounts);
    setMyEmoji(nextEmoji);
    const myMap = readMyReactions();
    if (nextEmoji) myMap[postId] = nextEmoji;
    else delete myMap[postId];
    writeMyReactions(myMap);
    try {
      const result = await toggleReaction({
        data: { postId, emoji: nextEmoji, visitorToken: readVisitorToken() },
      });
      if (!result.ok) throw new Error("reaction rejected");
      void queryClient.invalidateQueries({ queryKey: ["public-data"] });
    } catch (error) {
      console.error("Could not save reaction", error);
      setCounts(before.counts);
      setMyEmoji(before.myEmoji);
    }
  }

  async function postComment() {
    const trimmed = body.trim();
    if (!trimmed) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    try {
      const result = await sendComment({
        data: { postId, name: name.trim(), body: trimmed, lang },
      });
      if (!result.ok) throw new Error("comment rejected");
      setComments((current) => [
        ...current,
        {
          id: `local-${Date.now()}`,
          post_id: postId,
          author: name.trim(),
          body: trimmed,
          created_at: new Date().toISOString(),
        },
      ]);
      setBody("");
      setStatus("done");
      void queryClient.invalidateQueries({ queryKey: ["public-data"] });
    } catch (error) {
      console.error("Could not post comment", error);
      setStatus("error");
    }
  }

  return (
    <div className="border-t px-6 py-4">
      {/* Reactions */}
      <div className="flex flex-wrap items-center gap-2">
        {REACTION_EMOJIS.map((emoji) => {
          const count = counts[emoji] ?? 0;
          const mine = myEmoji === emoji;
          return (
            <button
              key={emoji}
              type="button"
              aria-pressed={mine}
              onClick={() => void react(emoji)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                mine
                  ? "border-brand bg-brand/10"
                  : "border-border/70 hover:bg-secondary"
              }`}
            >
              <span aria-hidden="true">{emoji}</span>
              {count > 0 && <span className="text-xs font-semibold">{count}</span>}
            </button>
          );
        })}
        <span className="ml-auto text-xs text-muted-foreground">
          {totalReactions} · {t("community.reactions")}
        </span>
      </div>

      {/* Comments toggle */}
      <button
        type="button"
        onClick={() => setShowComments((open) => !open)}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <MessageCircle className="size-4" aria-hidden="true" />
        {t("community.comments")} ({comments.length})
      </button>

      {showComments && (
        <div className="mt-3 space-y-4">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("community.emptyComments")}</p>
          ) : (
            <ul className="space-y-3">
              {comments.map((comment) => (
                <li key={comment.id} className="rounded-2xl bg-secondary/60 px-4 py-3">
                  <p className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold">
                    {comment.author || <span className="text-muted-foreground">—</span>}
                    <span className="text-xs font-normal text-muted-foreground">
                      {formatDate(comment.created_at)}
                    </span>
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
                    {comment.body}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {/* Comment form */}
          <div className="space-y-2 rounded-2xl border p-4">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t("community.namePlaceholder")}
              maxLength={80}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            />
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder={t("community.commentPlaceholder")}
              rows={3}
              maxLength={1000}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground" role="status">
                {status === "done"
                  ? t("community.posted")
                  : status === "error"
                    ? body.trim()
                      ? t("community.errComment")
                      : t("community.errRequired")
                    : ""}
              </span>
              <button
                type="button"
                onClick={() => void postComment()}
                disabled={status === "sending"}
                className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition-opacity disabled:opacity-60"
              >
                {status === "sending" ? t("community.posting") : t("community.post")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Page() {
  const { t, field, formatDate } = useI18n();
  const { communityPosts, reactions, comments } = useSite();
  const commentsByPost = useMemo(() => {
    const map: Record<string, PostComment[]> = {};
    for (const comment of comments as PostComment[]) {
      (map[comment.post_id] ??= []).push(comment);
    }
    return map;
  }, [comments]);
  const myReactions = useMemo(() => readMyReactions(), []);

  return (
    <>
      <PageHeader
        eyebrow={t("nav.community")}
        title={t("communityPosts.title")}
        subtitle={t("communityPosts.subtitle")}
      />

      <section className="container-page py-16">
        {communityPosts.length === 0 ? (
          <EmptyState icon={<Users />} text={t("empty.communityPosts")} />
        ) : (
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {communityPosts.map((post: CommunityPost, i: number) => {
              const imageUrl = resolveChurchImageUrl(post.image_url);
              const parts = dateParts(post.posted_date);
              return (
                <Reveal key={post.id} delay={i * 50}>
                  <article className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lg">
                    {imageUrl ? (
                      <div className="relative overflow-hidden">
                        <img
                          src={imageUrl}
                          alt=""
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      </div>
                    ) : (
                      <div className="grid aspect-[16/9] place-items-center bg-gradient-to-br from-brand/10 to-sky/10 text-brand/40">
                        <Users className="size-14" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col gap-3 p-6">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {post.author && (
                          <span className="flex items-center gap-1 font-medium text-foreground">
                            <User className="size-3" aria-hidden="true" />
                            {post.author}
                          </span>
                        )}
                        {parts && (
                          <span className="flex items-center gap-1">
                            <CalendarDays className="size-3" aria-hidden="true" />
                            {formatDate(post.posted_date)}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-semibold leading-snug transition-colors group-hover:text-brand">
                        {field(post, "title")}
                      </h2>

                      <p className="flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-4">
                        {field(post, "description")}
                      </p>
                    </div>

                    <PostEngagement
                      postId={post.id}
                      initialCounts={reactions[post.id] ?? {}}
                      initialComments={commentsByPost[post.id] ?? []}
                      initialMyEmoji={myReactions[post.id] ?? null}
                    />
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
