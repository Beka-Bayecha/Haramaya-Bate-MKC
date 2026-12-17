import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Facebook,
  Globe,
  HandHeart,
  Images,
  Instagram,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Mic2,
  Moon,
  Phone,
  Radio,
  Send,
  Sun,
  Users,
  X,
  Youtube,
} from "lucide-react";
import { useI18n } from "@/i18n";
import type { TKey } from "@/i18n/en";
import { LANGS, type Lang } from "@/lib/prefs";
import { useSite } from "@/hooks/use-site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const ABOUT_LINKS = [
  { to: "/about", label: "nav.aboutChurch" },
  { to: "/vision-mission", label: "nav.vision" },
  { to: "/statement-of-faith", label: "nav.faith" },
] as const satisfies ReadonlyArray<{ to: string; label: TKey }>;

const COMMUNITY_LINKS = [
  { to: "/community-posts", label: "nav.communityPosts" },
  { to: "/announcements", label: "nav.announcements" },
  { to: "/weekly-program", label: "nav.weeklyProgram" },
] as const satisfies ReadonlyArray<{ to: string; label: TKey }>;

const MAIN_LINKS = [
  { to: "/ministries", label: "nav.ministries" },
  { to: "/sermons", label: "nav.sermons" },
  { to: "/events", label: "nav.events" },
  { to: "/gallery", label: "nav.gallery" },
  { to: "/giving", label: "nav.giving" },
  { to: "/contact", label: "nav.contact" },
] as const satisfies ReadonlyArray<{ to: string; label: TKey }>;

// Condensed "More" dropdown for desktop — groups the remaining MAIN_LINKS
const MORE_LINKS = MAIN_LINKS;

export function Logo({ onDark }: { onDark?: boolean }) {
  const { c } = useSite();
  return (
    <Link to="/" className="group flex min-w-0 items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-transparent shadow-soft ring-1 ring-border transition-transform group-hover:scale-105">
        <img src="/MKC Logo.png" alt="" width={44} height={44} className="size-11 object-contain" />
      </span>
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block truncate font-display text-base font-semibold",
            onDark ? "text-navy-foreground" : "text-foreground",
          )}
        >
          {c("church_name") || "Harayama Bate MKC Church"}
        </span>
        <span
          className={cn(
            "block truncate text-[0.7rem] font-medium uppercase tracking-[0.14em]",
            onDark ? "text-navy-muted" : "text-muted-foreground",
          )}
        >
          {c("church_tagline")}
        </span>
      </span>
    </Link>
  );
}

export function ThemeToggle() {
  const { t } = useI18n();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Private mode: the choice lasts for this visit only.
    }
    setDark(next);
  };
  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full"
      onClick={toggle}
      aria-label={t(dark ? "nav.themeToLight" : "nav.themeToDark")}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}

export function LanguageSelect() {
  const { lang, setLang, t } = useI18n();
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-9 gap-1.5 rounded-full px-3 text-sm">
          <Globe aria-hidden="true" />
          <span className="sr-only">{t("nav.language")}: </span>
          <span className="font-semibold uppercase">{lang}</span>
          <ChevronDown className="opacity-60" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {LANGS.map((l: Lang) => (
          <DropdownMenuItem
            key={l}
            lang={l}
            onSelect={() => {
              setLang(l);
              void router.invalidate();
            }}
            className={cn("justify-between", l === lang && "font-semibold text-brand")}
          >
            {t(`lang.${l}`)}
            <span className="text-xs uppercase text-muted-foreground">{l}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LiveButton({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { t } = useI18n();
  const { liveSessions } = useSite();
  const isLiveNow = liveSessions.some((s) => s.is_live === true && s.published === true);

  return (
    <Button
      asChild
      size="pill"
      className={cn(
        "h-9 gap-2 px-4 text-sm transition-all",
        isLiveNow ? "bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/30" : "",
        className,
      )}
    >
      <Link to="/live" onClick={onClick}>
        <span className={cn("relative flex size-2 shrink-0", isLiveNow && "animate-pulse")}>
          <span className="absolute inline-flex size-full rounded-full bg-white opacity-75" style={{ animation: isLiveNow ? "ping 1.4s cubic-bezier(0, 0, 0.2, 1) infinite" : "none" }} />
          <span className="relative inline-flex size-2 rounded-full bg-white" />
        </span>
        {t("nav.live")}
      </Link>
    </Button>
  );
}

const navLink =
  "rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:text-brand";

/** Live stream banner shown when a session is currently on air */
function LiveBanner() {
  const { t } = useI18n();
  const { liveSessions } = useSite();
  const [dismissed, setDismissed] = useState(false);
  const liveSession = liveSessions.find((s) => s.is_live === true && s.published === true);

  if (!liveSession || dismissed) return null;

  return (
    <div className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-red-600 px-4 py-3 text-white sm:px-6">
      <div className="flex items-center gap-3">
        <span className="relative flex size-2.5 shrink-0">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-white" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{t("live.googleMeet")}</p>
          <p className="text-xs opacity-90 truncate">
            {`${t("home.liveEyebrow")} •`} {liveSession.title_en || liveSession.title_om || liveSession.title_am || "Service"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Button asChild size="sm" variant="secondary" className="text-xs font-semibold">
          <Link to="/live">{t("nav.live")}</Link>
        </Button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded-full p-1 hover:bg-red-700 transition-colors"
          aria-label="Dismiss"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}

function NavDropdown({
  label,
  items,
}: {
  label: string;
  items: ReadonlyArray<{ to: string; label: TKey }>;
}) {
  const { t } = useI18n();
  return (
    <div className="group relative">
      {/* Trigger */}
      <button
        type="button"
        className={cn(
          navLink,
          "flex items-center gap-1 select-none cursor-default group-hover:bg-secondary group-hover:text-foreground",
        )}
        tabIndex={0}
      >
        {label}
        <ChevronDown
          className="size-3.5 opacity-50 transition-transform duration-200 group-hover:rotate-180"
          aria-hidden="true"
        />
      </button>

      {/* Panel — hidden until group hover */}
      <div className="invisible absolute left-0 top-full z-50 pt-1 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
        <div className="min-w-52 overflow-hidden rounded-2xl border bg-background p-1.5 shadow-lg shadow-black/10 ring-1 ring-border/50">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:text-brand"
            >
              {t(item.label)}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function Header() {
  const { t } = useI18n();
  const { c } = useSite();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const mobileNavLink =
    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors hover:bg-secondary data-[status=active]:bg-brand/10 data-[status=active]:text-brand";

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-3">
        {/* Logo */}
        <Logo />

        {/* Desktop nav */}
        <nav aria-label={t("nav.menu")} className="ml-auto hidden items-center gap-0.5 lg:flex">
          <Link to="/" className={navLink} activeOptions={{ exact: true }}>
            {t("nav.home")}
          </Link>
          <Link to="/leadership" className={navLink}>
            {t("nav.leadership")}
          </Link>
          <NavDropdown label={t("nav.community")} items={COMMUNITY_LINKS} />
          <NavDropdown label={t("nav.more")} items={MORE_LINKS} />
          <NavDropdown label={t("nav.about")} items={ABOUT_LINKS} />
        </nav>

        {/* Right controls */}
        <div className="ml-auto flex items-center gap-1 lg:ml-3">
          <LanguageSelect />
          <ThemeToggle />
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label={t("member.title")}
          >
            <Link to="/member">
              <Users className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <LiveButton className="hidden sm:inline-flex" />

          {/* Mobile hamburger */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="ml-1 rounded-full lg:hidden"
                aria-label={t("nav.openMenu")}
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>

            {/* ── Modern mobile drawer ── */}
            <SheetContent
              side="right"
              className="flex w-[min(20rem,92vw)] flex-col gap-0 overflow-hidden p-0"
            >
              {/* Header */}
              <div className="flex items-center gap-3 border-b bg-gradient-to-r from-brand/5 to-sky/5 px-5 py-4">
                <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-2xl ring-1 ring-border">
                  <img src="/favicon.png" alt="" className="size-full object-contain" />
                </span>
                <div className="min-w-0">
                  <SheetTitle className="truncate text-sm font-bold leading-tight">
                    {c("church_name") || "Harayama Bate MKC"}
                  </SheetTitle>
                  <p className="truncate text-[10px] uppercase tracking-widest text-muted-foreground">
                    {c("church_tagline")}
                  </p>
                </div>
              </div>

              {/* Scrollable nav body */}
              <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label={t("nav.menu")}>

                {/* Home */}
                <Link
                  to="/"
                  onClick={close}
                  activeOptions={{ exact: true }}
                  className={mobileNavLink}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Radio className="size-4" />
                  </span>
                  {t("nav.home")}
                  <ChevronRight className="ml-auto size-4 text-muted-foreground/40" />
                </Link>

                <Link to="/leadership" onClick={close} className={mobileNavLink}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-sky/10 text-sky">
                    <Users className="size-4" />
                  </span>
                  {t("nav.leadership")}
                  <ChevronRight className="ml-auto size-4 text-muted-foreground/40" />
                </Link>

                {/* Community section */}
                <p className="mt-4 mb-1 px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t("nav.community")}
                </p>
                <div className="space-y-0.5">
                  {[
                    { to: "/community-posts" as const, label: "nav.communityPosts" as TKey, icon: MessageCircle, color: "bg-purple-500/10 text-purple-500" },
                    { to: "/announcements" as const, label: "nav.announcements" as TKey, icon: Bell, color: "bg-orange-500/10 text-orange-500" },
                    { to: "/weekly-program" as const, label: "nav.weeklyProgram" as TKey, icon: CalendarDays, color: "bg-green-500/10 text-green-500" },
                  ].map(({ to, label, icon: Icon, color }) => (
                    <Link key={to} to={to} onClick={close} className={mobileNavLink}>
                      <span className={`grid size-8 shrink-0 place-items-center rounded-xl ${color}`}>
                        <Icon className="size-4" />
                      </span>
                      {t(label)}
                      <ChevronRight className="ml-auto size-4 text-muted-foreground/40" />
                    </Link>
                  ))}
                </div>

                {/* More section */}
                <p className="mt-4 mb-1 px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t("nav.more")}
                </p>
                <div className="space-y-0.5">
                  {[
                    { to: "/ministries" as const, label: "nav.ministries" as TKey, icon: HandHeart, color: "bg-pink-500/10 text-pink-500" },
                    { to: "/sermons" as const, label: "nav.sermons" as TKey, icon: Mic2, color: "bg-indigo-500/10 text-indigo-500" },
                    { to: "/events" as const, label: "nav.events" as TKey, icon: CalendarDays, color: "bg-cyan-500/10 text-cyan-500" },
                    { to: "/gallery" as const, label: "nav.gallery" as TKey, icon: Images, color: "bg-amber-500/10 text-amber-500" },
                    { to: "/giving" as const, label: "nav.giving" as TKey, icon: BookOpen, color: "bg-emerald-500/10 text-emerald-500" },
                    { to: "/contact" as const, label: "nav.contact" as TKey, icon: Mail, color: "bg-sky-500/10 text-sky-500" },
                  ].map(({ to, label, icon: Icon, color }) => (
                    <Link key={to} to={to} onClick={close} className={mobileNavLink}>
                      <span className={`grid size-8 shrink-0 place-items-center rounded-xl ${color}`}>
                        <Icon className="size-4" />
                      </span>
                      {t(label)}
                      <ChevronRight className="ml-auto size-4 text-muted-foreground/40" />
                    </Link>
                  ))}
                </div>

                {/* About section */}
                <p className="mt-4 mb-1 px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t("nav.about")}
                </p>
                <div className="space-y-0.5">
                  {ABOUT_LINKS.map((item) => (
                    <Link key={item.to} to={item.to} onClick={close} className={mobileNavLink}>
                      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                        <ChevronRight className="size-4" />
                      </span>
                      {t(item.label)}
                      <ChevronRight className="ml-auto size-4 text-muted-foreground/40" />
                    </Link>
                  ))}
                  <Link to="/prayer" onClick={close} className={mobileNavLink}>
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                      <BookOpen className="size-4" />
                    </span>
                    {t("nav.prayer")}
                    <ChevronRight className="ml-auto size-4 text-muted-foreground/40" />
                  </Link>
                </div>
              </nav>

              {/* Bottom action area */}
              <div className="shrink-0 space-y-2 border-t bg-muted/40 px-3 py-3">
                <LiveButton className="w-full" onClick={close} />
                <Link
                  to="/member"
                  onClick={close}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-full border text-sm font-semibold transition-colors hover:bg-secondary"
                >
                  <Users className="size-4" aria-hidden="true" />
                  {t("member.title")}
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { t } = useI18n();
  const { c, raw } = useSite();
  const socials = [
    { href: raw("facebook_url"), label: "Facebook", icon: Facebook },
    { href: raw("youtube_url"), label: "YouTube", icon: Youtube },
    { href: raw("telegram_url"), label: "Telegram", icon: Send },
    { href: raw("instagram_url"), label: "Instagram", icon: Instagram },
  ].filter((s) => /^https?:\/\//.test(s.href));
  const address = c("address");
  const phone = raw("phone");
  const email = raw("email");
  const footerLink = "text-navy-muted transition-colors hover:text-navy-foreground";
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-5">
          <Logo onDark />
          <p className="max-w-xs text-sm leading-relaxed text-navy-muted">
            {t("home.heroSubtitle")}
          </p>
          {socials.length > 0 && (
            <div className="flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid size-10 place-items-center rounded-full border border-navy-foreground/20 transition-colors hover:bg-navy-foreground/10"
                >
                  <s.icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-sky">
            {t("footer.explore")}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {ABOUT_LINKS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={footerLink}>
                  {t(item.label)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/ministries" className={footerLink}>
                {t("nav.ministries")}
              </Link>
            </li>
            <li>
              <Link to="/admin" className={footerLink}>
                {t("footer.admin")}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-sky">
            {t("footer.connect")}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {(
              [
                { to: "/sermons", label: "nav.sermons" },
                { to: "/live", label: "nav.live" },
                { to: "/events", label: "nav.eventsFull" },
                { to: "/gallery", label: "nav.gallery" },
                { to: "/giving", label: "nav.givingFull" },
                { to: "/prayer", label: "nav.prayer" },
                { to: "/contact", label: "nav.contactFull" },
              ] as const
            ).map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={footerLink}>
                  {t(item.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-sky">
            {t("footer.visit")}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-navy-muted">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden="true" />
              <span className="whitespace-pre-line">{address || t("common.notProvided")}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden="true" />
              {phone ? (
                <a href={`tel:${phone.replace(/\s+/g, "")}`} className="hover:text-navy-foreground">
                  {phone}
                </a>
              ) : (
                <span>{t("common.notProvided")}</span>
              )}
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden="true" />
              {email ? (
                <a href={`mailto:${email}`} className="break-all hover:text-navy-foreground">
                  {email}
                </a>
              ) : (
                <span>{t("common.notProvided")}</span>
              )}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-navy-muted">
          <p>
            © {new Date().getFullYear()} {c("church_name") || "Harayama Bate MKC Church"}.{" "}
            {t("footer.rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Header + page + footer for every public page. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <LiveBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
