import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { PageHeader, EmptyState, Reveal } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Users, CalendarDays, User, MessageCircle, ShieldCheck, LogIn } from "lucide-react";
import { resolveChurchImageUrl, dateParts } from "@/lib/content";
import { REACTION_EMOJIS } from "@/lib/engagement.functions";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type CommunityPost = Database["public"]["Tables"]["community_posts"]["Row"];
type PostComment = Pick<
  Database["public"]["Tables"]["post_comments"]["Row"],
  "id" | "post_id" | "author" | "body" | "created_at" | "parent_comment_id" | "is_admin_reply"
>;
type MemberUser = { id: string; email?: string | null; fullName?: string | null };

function memberFromSessionUser(user: unknown): MemberUser | null {
  if (!user || typeof user !== "object") return null;
  const record = user as {
    id?: string;
    email?: string | null;
    user_metadata?: Record<string, unknown>;
  };
  if (!record.id) return null;
  const fullName = record.user_metadata?.["full_name"];
  return {
    id: record.id,
    email: record.email ?? null,
    fullName: typeof fullName === "string" ? fullName : null,
  };
}

export const Route = createFileRoute("/community-posts")({
  head: () => pageMeta("communityPosts.title", "communityPosts.subtitle"),
  component: Page,
});

/** Emoji reaction buttons + comment thread for one community post. Members only. */
function PostEngagement({
  postId,
  member,
  initialCounts,
  initialComments,
  initialMyEmoji,
}: {
  postId: string;
  member: MemberUser | null;
  initialCounts: Record<string, number>;
  initialComments: PostComment[];
  initialMyEmoji: string | null;
}) {
  const { t, lang, formatDate } = useI18n();
  const queryClient = useQueryClient();
  const [counts, setCounts] = useState<Record<string, number>>(initialCounts);
  const [myEmoji, setMyEmoji] = useState<string | null>(initialMyEmoji);
  const [comments, setComments] = useState<PostComment[]>(initialComments);
  const [showComments, setShowComments] = useState(false);
  const [name, setName] = useState(member?.fullName ?? "");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  useEffect(() => {
    setName(member?.fullName ?? "");
  }, [member?.fullName, member?.id]);

  const threads = useMemo(() => {
    const topLevel = comments.filter((c) => !c.parent_comment_id);
    const replies = comments.filter((c) => c.parent_comment_id);
    return topLevel.map((parent) => ({
      parent,
      replies: replies.filter((r) => r.parent_comment_id === parent.id),
    }));
  }, [comments]);

  const totalReactions = useMemo(
    () => Object.values(counts).reduce((sum, count) => sum + count, 0),
    [counts],
  );

  async function react(emoji: (typeof REACTION_EMOJIS)[number]) {
    if (!member) return;
    const nextEmoji = myEmoji === emoji ? null : emoji;
    const before = { counts, myEmoji };
    const nextCounts = { ...counts };
    if (myEmoji) nextCounts[myEmoji] = Math.max(0, (nextCounts[myEmoji] ?? 1) - 1);
    if (nextEmoji) nextCounts[nextEmoji] = (nextCounts[nextEmoji] ?? 0) + 1;
    setCounts(nextCounts);
    setMyEmoji(nextEmoji);
    try {
      const removed = await supabase
        .from("post_reactions")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", member.id);
      if (removed.error) throw removed.error;
      if (nextEmoji) {
        const inserted = await supabase.from("post_reactions").insert({
          post_id: postId,
          user_id: member.id,
          emoji: nextEmoji,
        });
        if (inserted.error) throw inserted.error;
      }
      void queryClient.invalidateQueries({ queryKey: ["public-data"] });
    } catch (error) {
      console.error("Could not save reaction", error);
      setCounts(before.counts);
      setMyEmoji(before.myEmoji);
    }
  }

  async function postComment() {
    if (!member) return;
    const trimmed = body.trim();
    if (!trimmed) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    try {
      const inserted = await supabase
        .from("post_comments")
        .insert({
          post_id: postId,
          user_id: member.id,
          user_email: member.email ?? "",
          author: name.trim() || (member.email ?? "").split("@")[0] || "Member",
          body: trimmed,
          lang,
          is_admin_reply: false,
        })
        .select("id,post_id,author,body,created_at,parent_comment_id,is_admin_reply")
        .single();
      if (inserted.error || !inserted.data) throw inserted.error ?? new Error("no row");
      setComments((current) => [...current, inserted.data as PostComment]);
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
      {member ? (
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
                  mine ? "border-brand bg-brand/10" : "border-border/70 hover:bg-secondary"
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
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-secondary/60 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            <LogIn className="size-4 text-brand" aria-hidden="true" />
            {t("member.gate")}
          </p>
          <div className="flex gap-2">
            <Button asChild size="sm" variant="outline" className="rounded-full">
              <Link to="/member">{t("member.signInTab")}</Link>
            </Button>
            <Button asChild size="sm" className="rounded-full">
              <Link to="/member">{t("member.signUpTab")}</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Comments toggle */}
      <button
        type="button"
        onClick={() => setShowComments((open) => !open)}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <MessageCircle className="size-4" aria-hidden="true" />
        {t("community.comments")} ({threads.length})
      </button>

      {showComments && (
        <div className="mt-3 space-y-4">
          {threads.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("community.emptyComments")}</p>
          ) : (
            <ul className="space-y-3">
              {threads.map(({ parent, replies }) => (
                <li key={parent.id} className="space-y-2">
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold">
                      {parent.author || "—"}
                      <span className="text-xs font-normal text-muted-foreground">
                        {formatDate(parent.created_at)}
                      </span>
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
                      {parent.body}
                    </p>
                  </div>
                  {replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="ml-4 rounded-2xl border border-brand/30 bg-brand/5 px-4 py-3"
                    >
                      <p className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-brand">
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                        {reply.author}
                        <span className="text-xs font-normal text-muted-foreground">
                          {formatDate(reply.created_at)}
                        </span>
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
                        {reply.body}
                      </p>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          )}

          {/* Comment form — members only */}
          {member ? (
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
          ) : (
            <p className="text-sm text-muted-foreground">{t("member.gatePrompt")}</p>
          )}
        </div>
      )}
    </div>
  );
}

function Page() {
  const { t, field, formatDate } = useI18n();
  const { communityPosts, reactions, comments } = useSite();
  const [member, setMember] = useState<MemberUser | null>(null);
  const [myReactions, setMyReactions] = useState<Record<string, string>>({});

  // Track the signed-in member (reactions and comments require an account).
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setMember(memberFromSessionUser(data.session?.user));
      })
      .catch((err) => console.error("Could not restore member session", err));
    try {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (active) setMember(memberFromSessionUser(session?.user));
      });
      unsubscribe = () => data.subscription.unsubscribe();
    } catch (err) {
      console.error("Could not watch auth state", err);
    }
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  // Load this member's existing reactions so their choice is highlighted.
  useEffect(() => {
    if (!member) {
      setMyReactions({});
      return;
    }
    void supabase
      .from("post_reactions")
      .select("post_id,emoji")
      .eq("user_id", member.id)
      .then(
        ({ data, error }) => {
          if (error) {
            console.error("Could not load member reactions", error);
            return;
          }
          const map: Record<string, string> = {};
          for (const row of data ?? []) map[row.post_id] = row.emoji;
          setMyReactions(map);
        },
        (err) => console.error("Could not load member reactions", err),
      );
  }, [member]);

  const commentsByPost = useMemo(() => {
    const map: Record<string, PostComment[]> = {};
    for (const comment of comments as PostComment[]) {
      (map[comment.post_id] ??= []).push(comment);
    }
    return map;
  }, [comments]);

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
                      member={member}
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
