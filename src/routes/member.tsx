import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CheckCircle2,
  HeartHandshake,
  KeyRound,
  LogIn,
  Mail,
  MessageCircle,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { recordMemberEvent } from "@/lib/engagement.functions";

export const Route = createFileRoute("/member")({
  head: () => pageMeta("member.title", "member.subtitle"),
  component: Page,
});

type Tab = "signin" | "signup";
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

function Page() {
  const { t } = useI18n();
  const { c } = useSite();
  const recordEvent = useServerFn(recordMemberEvent);
  const [tab, setTab] = useState<Tab>("signin");
  const [member, setMember] = useState<MemberUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [fromWhere, setFromWhere] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setMember(memberFromSessionUser(data.session?.user));
      })
      .catch((err) => console.error("Could not restore member session", err))
      .finally(() => {
        if (active) setChecking(false);
      });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setMember(memberFromSessionUser(session?.user));
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  function switchTab(next: Tab) {
    setTab(next);
    setError("");
    setCheckEmail(false);
  }

  // Notify the admin dashboard when this member signs in or out.
  useEffect(() => {
    if (member?.id && member.email) {
      void recordEvent({ data: { kind: "member_login", email: member.email } }).catch((err) =>
        console.error("Could not record member login", err),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member?.id]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (tab === "signup") {
      if (!fullName.trim()) {
        setError(t("member.errFullName"));
        return;
      }
      if (password.length < 8) {
        setError(t("auth.errPassword"));
        return;
      }
      if (password !== confirmPassword) {
        setError(t("member.errMismatch"));
        return;
      }
    } else if (!email.trim() || password.length < 8) {
      setError(t("auth.errPassword"));
      return;
    }
    setBusy(true);
    try {
      if (tab === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              from_place: fromWhere.trim(),
            },
          },
        });
        if (signUpError) throw signUpError;
        if (!data.session) setCheckEmail(true);
      }
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Member authentication failed", err);
      setError(t("auth.errSignIn"));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      if (member?.email) {
        await recordEvent({ data: { kind: "member_logout", email: member.email } });
      }
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (err) {
      console.error("Member sign-out failed", err);
    } finally {
      setBusy(false);
    }
  }

  const tagline = c("church_tagline");

  return (
    <main className="relative min-h-screen overflow-hidden bg-navy text-navy-foreground">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 size-96 rounded-full bg-sky/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 size-[28rem] rounded-full border border-navy-foreground/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-24 size-[24rem] rounded-full border border-navy-foreground/10"
      />

      <div className="container-page relative grid items-center gap-12 pt-24 pb-16 lg:grid-cols-[1.05fr_minmax(26rem,0.95fr)] lg:pt-32 lg:pb-24">
        {/* Left: brand + benefit highlights */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl shadow-lg shadow-navy/30">
              <img src="/MKC Logo.png" alt="" className="size-full object-contain" />
            </span>
            <div>
              <p className="font-display text-xl font-bold tracking-tight">
                {c("church_name") || "Harayama Bate MKC Church"}
              </p>
              {tagline && <p className="text-sm text-navy-muted">{tagline}</p>}
            </div>
          </div>

          <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-sky backdrop-blur">
              <HeartHandshake className="size-3.5" aria-hidden="true" />
              {t("member.tagline")}
            </span>
            <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {t("member.title")}
            </h1>
            <p className="text-lg leading-relaxed text-navy-muted">{t("member.subtitle")}</p>
          </div>

          <ul className="grid max-w-xl gap-4 sm:grid-cols-3">
            {[
              { icon: HeartHandshake, key: "community.reactions" as const },
              { icon: MessageCircle, key: "community.comments" as const },
              { icon: ShieldCheck, key: "nav.community" as const },
            ].map(({ icon: Icon, key }) => (
              <li
                key={key}
                className="rounded-2xl border border-navy-foreground/10 bg-white/5 px-4 py-5 backdrop-blur"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-sky/20 text-sky">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold">{t(key)}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Right: auth card */}
        <section className="w-full">
          <div className="rounded-3xl border border-navy-foreground/10 bg-background p-6 text-foreground shadow-2xl shadow-navy/40 sm:p-8">
            {checking ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                {t("admin.authChecking")}
              </p>
            ) : member ? (
              <div className="space-y-6 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand">
                  <CheckCircle2 className="size-7" aria-hidden="true" />
                </span>
                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    {t("member.signedInTitle")}
                  </h2>
                  <p className="text-sm text-muted-foreground">{t("member.signedInText")}</p>
                  {member.fullName && <p className="text-lg font-semibold">{member.fullName}</p>}
                  <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-medium">
                    <Mail className="size-4 text-brand" aria-hidden="true" />
                    {t("member.signedInAs")}: {member.email}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button asChild size="pill">
                    <Link to="/community-posts">{t("member.goCommunity")}</Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="pill"
                    onClick={() => void signOut()}
                    disabled={busy}
                  >
                    {t("member.signOut")}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-2 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
                    <KeyRound className="size-6" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    {t("member.title")}
                  </h2>
                  <p className="text-sm text-muted-foreground">{t("member.subtitle")}</p>
                </div>

                {checkEmail && (
                  <p
                    role="status"
                    className="rounded-xl border border-brand/30 bg-brand/5 px-4 py-3 text-sm"
                  >
                    {t("auth.checkEmail")}
                  </p>
                )}

                {/* Tabs */}
                <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
                  {(
                    [
                      { id: "signin", label: t("member.signInTab"), icon: LogIn },
                      { id: "signup", label: t("member.signUpTab"), icon: UserPlus },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => switchTab(id)}
                      aria-pressed={tab === id}
                      className={`flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                        tab === id
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {label}
                    </button>
                  ))}
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                  >
                    {error}
                  </p>
                )}

                <form className="space-y-4" onSubmit={(event) => void submit(event)}>
                  {tab === "signup" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block space-y-2 text-sm font-medium">
                        {t("member.fullName")}
                        <Input
                          type="text"
                          autoComplete="name"
                          required
                          maxLength={120}
                          value={fullName}
                          onChange={(event) => setFullName(event.target.value)}
                          className="h-12 rounded-xl px-4"
                        />
                      </label>
                      <label className="block space-y-2 text-sm font-medium">
                        {t("member.phone")}
                        <Input
                          type="tel"
                          autoComplete="tel"
                          maxLength={40}
                          value={phone}
                          onChange={(event) => setPhone(event.target.value)}
                          className="h-12 rounded-xl px-4"
                        />
                      </label>
                    </div>
                  )}
                  <label className="block space-y-2 text-sm font-medium">
                    {t("auth.email")}
                    <Input
                      type="email"
                      autoComplete="username"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="h-12 rounded-xl px-4"
                    />
                  </label>
                  {tab === "signup" && (
                    <label className="block space-y-2 text-sm font-medium">
                      {t("member.fromWhere")}
                      <Input
                        type="text"
                        maxLength={120}
                        value={fromWhere}
                        onChange={(event) => setFromWhere(event.target.value)}
                        className="h-12 rounded-xl px-4"
                      />
                    </label>
                  )}
                  <label className="block space-y-2 text-sm font-medium">
                    {t("auth.password")}
                    <Input
                      type="password"
                      autoComplete={tab === "signin" ? "current-password" : "new-password"}
                      required
                      minLength={8}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="h-12 rounded-xl px-4"
                    />
                  </label>
                  {tab === "signup" && (
                    <label className="block space-y-2 text-sm font-medium">
                      {t("member.confirmPassword")}
                      <Input
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        className="h-12 rounded-xl px-4"
                      />
                    </label>
                  )}
                  <Button type="submit" size="pill" className="w-full" disabled={busy}>
                    {busy
                      ? t("auth.signingIn")
                      : tab === "signin"
                        ? t("auth.signIn")
                        : t("auth.signUp")}
                  </Button>
                </form>

                <p className="text-center text-xs text-muted-foreground">
                  {tab === "signin" ? t("auth.toSignUp") : t("auth.toSignIn")} —{" "}
                  <button
                    type="button"
                    className="font-semibold text-brand hover:underline"
                    onClick={() => switchTab(tab === "signin" ? "signup" : "signin")}
                  >
                    {tab === "signin" ? t("member.signUpTab") : t("member.signInTab")}
                  </button>
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
