import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Facebook,
  Globe,
  HandHeart,
  Home,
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
import { VersePopup } from "@/components/site/VersePopup";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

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

const MORE_LINKS = MAIN_LINKS;

export function Logo({ onDark }: { onDark?: boolean }) {
  const { c } = useSite();
  return (
    <Link to="/" className="group flex min-w-0 items-center gap-2.5">
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full bg-transparent ring-1 transition-transform group-hover:scale-105",
          onDark ? "ring-white/25" : "ring-border",
        )}
      >
        <img src="/MKC Logo.png" alt="" width={36} height={36} className="size-9 object-contain" />
      </span>
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block truncate font-display text-sm font-semibold sm:text-base",
            onDark ? "text-navy-foreground" : "text-foreground",
          )}
        >
          {c("church_name") || "Haramaya Bate MKC"}
        </span>
        <span
          className={cn(
            "hidden truncate text-[0.65rem] font-medium uppercase tracking-[0.14em] sm:block",
            onDark ? "text-navy-muted" : "text-muted-foreground",
          )}
        >
          {c("church_tagline")}
        </span>
      </span>
    </Link>
  );
}

export function ThemeToggle({ onDark }: { onDark?: boolean }) {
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
      className={cn(
        "size-9 rounded-full",
        onDark && "text-white/90 hover:bg-white/10 hover:text-white",
      )}
      onClick={toggle}
      aria-label={t(dark ? "nav.themeToLight" : "nav.themeToDark")}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}

export function LanguageSelect({ onDark }: { onDark?: boolean }) {
  const { lang, setLang, t } = useI18n();
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-9 gap-1 rounded-full px-2.5 text-xs font-bold uppercase sm:px-3 sm:text-sm",
            onDark && "text-white/90 hover:bg-white/10 hover:text-white",
          )}
        >
          <Globe className="size-3.5" aria-hidden="true" />
          <span className="sr-only">{t("nav.language")}: </span>
          <span>{lang}</span>
          <ChevronDown className="size-3 opacity-60" aria-hidden="true" />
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
  return (
    <Button asChild size="pill" className={cn("h-9 gap-2 px-4 text-sm", className)}>
      <Link to="/live" onClick={onClick}>
        <span className="live-dot" aria-hidden="true" />
        {t("nav.live")}
      </Link>
    </Button>
  );
}

const navLinkLight =
  "rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:text-brand";
const navLinkDark =
  "rounded-full px-3.5 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white data-[status=active]:text-sky";

const DARK_HERO_ROUTES = new Set([
  "/",
  "/about",
  "/announcements",
  "/community-posts",
  "/contact",
  "/events",
  "/gallery",
  "/giving",
  "/leadership",
  "/live",
  "/member",
  "/ministries",
  "/prayer",
  "/sermons",
  "/statement-of-faith",
  "/vision-mission",
  "/weekly-program",
]);

function NavDropdown({
  label,
  items,
  onDark,
}: {
  label: string;
  items: ReadonlyArray<{ to: string; label: TKey }>;
  onDark?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="group relative">
      <button
        type="button"
        className={cn(
          onDark ? navLinkDark : navLinkLight,
          "flex items-center gap-1 select-none cursor-default",
          onDark
            ? "group-hover:bg-white/10 group-hover:text-white"
            : "group-hover:bg-secondary group-hover:text-foreground",
        )}
        tabIndex={0}
      >
        {label}
        <ChevronDown
          className="size-3.5 opacity-50 transition-transform duration-200 group-hover:rotate-180"
          aria-hidden="true"
        />
      </button>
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
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hasDarkHero = DARK_HERO_ROUTES.has(pathname.replace(/\/+$/, "") || "/");
  const onDark = hasDarkHero && !scrolled;
  const navLink = onDark ? navLinkDark : navLinkLight;

  const mobileNavLink =
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/85 transition-all hover:bg-white/10 hover:text-white active:scale-[0.99] data-[status=active]:bg-white/15 data-[status=active]:text-sky";
  const mobileTileLink =
    "flex flex-col items-start gap-2 rounded-2xl border border-white/10 bg-white/5 p-3 text-xs font-semibold text-white/85 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-[0.98] data-[status=active]:border-sky/40 data-[status=active]:bg-sky/15 data-[status=active]:text-sky";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300",
        scrolled
          ? "border-border/60 bg-background/85 backdrop-blur-xl"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="container-page flex h-14 items-center gap-2 sm:h-16 sm:gap-3">
        <Logo onDark={onDark} />

        {/* Desktop nav */}
        <nav aria-label={t("nav.menu")} className="ml-auto hidden items-center gap-0.5 lg:flex">
          <Link to="/" className={navLink} activeOptions={{ exact: true }}>
            {t("nav.home")}
          </Link>
          <Link to="/leadership" className={navLink}>
            {t("nav.leadership")}
          </Link>
          <NavDropdown label={t("nav.community")} items={COMMUNITY_LINKS} onDark={onDark} />
          <NavDropdown label={t("nav.more")} items={MORE_LINKS} onDark={onDark} />
          <NavDropdown label={t("nav.about")} items={ABOUT_LINKS} onDark={onDark} />
        </nav>

        {/* Right controls */}
        <div className="ml-auto flex items-center gap-0.5 lg:ml-3">
          <LanguageSelect onDark={onDark} />
          <ThemeToggle onDark={onDark} />
          <Button
            asChild
            variant="ghost"
            size="icon"
            className={cn(
              "hidden size-9 rounded-full sm:grid",
              onDark && "text-white/90 hover:bg-white/10 hover:text-white",
            )}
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
                className={cn(
                  "size-9 rounded-full lg:hidden",
                  onDark && "text-white/90 hover:bg-white/10 hover:text-white",
                )}
                aria-label={t("nav.openMenu")}
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="right"
              hideCloseButton
              overlayClassName="bg-black/35 backdrop-blur-[3px]"
              className="flex w-[min(21.5rem,90vw)] flex-col gap-0 overflow-hidden border-l border-white/15 bg-navy/88 p-0 text-white shadow-[-24px_0_64px_-16px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
            >
              {/* Subtle ambient glows matching the hero and Daily Verse card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-sky/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-16 size-48 rounded-full bg-primary/25 blur-3xl"
              />

              {/* Drawer header */}
              <div className="relative flex items-center gap-3 border-b border-white/12 px-4 py-4">
                <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white/10 ring-1 ring-white/25">
                  <img src="/MKC Logo.png" alt="" className="size-9 object-contain" />
                </span>
                <div className="min-w-0 flex-1">
                  <SheetTitle className="truncate font-display text-sm font-semibold leading-tight text-white">
                    {c("church_name") || "Haramaya Bate MKC"}
                  </SheetTitle>
                  <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.14em] text-sky/90">
                    {c("church_tagline")}
                  </p>
                </div>
                <SheetClose
                  aria-label={t("common.close")}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/10 text-white/80 transition-all hover:bg-white/20 hover:text-white active:scale-95"
                >
                  <X className="size-4" />
                </SheetClose>
              </div>

              {/* Scrollable nav body */}
              <nav
                className="relative flex-1 overflow-y-auto px-3.5 py-4"
                aria-label={t("nav.menu")}
              >
                {/* Primary links */}
                <div className="space-y-1 rounded-2xl border border-white/10 bg-white/5 p-1.5">
                  <Link
                    to="/"
                    onClick={close}
                    activeOptions={{ exact: true }}
                    className={mobileNavLink}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/10 text-sky">
                      <Home className="size-4" />
                    </span>
                    <span className="flex-1">{t("nav.home")}</span>
                    <ChevronRight className="size-4 text-white/35" />
                  </Link>
                  <Link to="/leadership" onClick={close} className={mobileNavLink}>
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/10 text-sky">
                      <Users className="size-4" />
                    </span>
                    <span className="flex-1">{t("nav.leadership")}</span>
                    <ChevronRight className="size-4 text-white/35" />
                  </Link>
                </div>

                {/* Community section */}
                <p className="mt-5 mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-sky/80">
                  {t("nav.community")}
                </p>
                <div className="space-y-1 rounded-2xl border border-white/10 bg-white/5 p-1.5">
                  {[
                    {
                      to: "/community-posts" as const,
                      label: "nav.communityPosts" as TKey,
                      icon: MessageCircle,
                    },
                    {
                      to: "/announcements" as const,
                      label: "nav.announcements" as TKey,
                      icon: Bell,
                    },
                    {
                      to: "/weekly-program" as const,
                      label: "nav.weeklyProgram" as TKey,
                      icon: CalendarDays,
                    },
                  ].map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} onClick={close} className={mobileNavLink}>
                      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/10 text-white/90">
                        <Icon className="size-4" />
                      </span>
                      <span className="flex-1">{t(label)}</span>
                      <ChevronRight className="size-4 text-white/35" />
                    </Link>
                  ))}
                </div>

                {/* Explore grid */}
                <p className="mt-5 mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-sky/80">
                  {t("nav.more")}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      to: "/ministries" as const,
                      label: "nav.ministries" as TKey,
                      icon: HandHeart,
                    },
                    {
                      to: "/sermons" as const,
                      label: "nav.sermons" as TKey,
                      icon: Mic2,
                    },
                    {
                      to: "/events" as const,
                      label: "nav.events" as TKey,
                      icon: CalendarDays,
                    },
                    {
                      to: "/gallery" as const,
                      label: "nav.gallery" as TKey,
                      icon: Images,
                    },
                    {
                      to: "/giving" as const,
                      label: "nav.giving" as TKey,
                      icon: BookOpen,
                    },
                    {
                      to: "/contact" as const,
                      label: "nav.contact" as TKey,
                      icon: Mail,
                    },
                  ].map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} onClick={close} className={mobileTileLink}>
                      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/10 text-sky">
                        <Icon className="size-4" />
                      </span>
                      <span className="truncate">{t(label)}</span>
                    </Link>
                  ))}
                </div>

                {/* About section */}
                <p className="mt-5 mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-sky/80">
                  {t("nav.about")}
                </p>
                <div className="space-y-1 rounded-2xl border border-white/10 bg-white/5 p-1.5">
                  {ABOUT_LINKS.map((item) => (
                    <Link key={item.to} to={item.to} onClick={close} className={mobileNavLink}>
                      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/10 text-white/80">
                        <ChevronRight className="size-4" />
                      </span>
                      <span className="flex-1">{t(item.label)}</span>
                      <ChevronRight className="size-4 text-white/35" />
                    </Link>
                  ))}
                  <Link to="/prayer" onClick={close} className={mobileNavLink}>
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/10 text-sky">
                      <BookOpen className="size-4" />
                    </span>
                    <span className="flex-1">{t("nav.prayer")}</span>
                    <ChevronRight className="size-4 text-white/35" />
                  </Link>
                </div>
              </nav>

              {/* Bottom action dock */}
              <div className="relative shrink-0 space-y-2 border-t border-white/12 bg-black/20 px-4 pt-3.5 pb-4 pb-safe">
                <LiveButton
                  className="h-10 w-full bg-gradient-to-r from-white via-white to-sky/90 text-navy shadow-[0_8px_24px_-6px_rgba(255,255,255,0.3)] hover:bg-white/95"
                  onClick={close}
                />
                <Link
                  to="/member"
                  onClick={close}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 text-sm font-semibold text-white/90 transition-all hover:bg-white/20 hover:text-white active:scale-[0.99]"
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

/** Sticky bottom navigation bar shown only on mobile */
function MobileBottomNav() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const items = [
    { to: "/" as const, label: "nav.home", icon: Home, exact: true },
    { to: "/sermons" as const, label: "nav.sermons", icon: Mic2, exact: false },
    { to: "/events" as const, label: "nav.events", icon: CalendarDays, exact: false },
    { to: "/gallery" as const, label: "nav.gallery", icon: Images, exact: false },
    { to: "/giving" as const, label: "nav.giving", icon: BookOpen, exact: false },
  ] as const;

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-border/60 bg-background/95 backdrop-blur-xl pb-safe lg:hidden"
    >
      <div className="flex items-stretch">
        {items.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? pathname === to : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-wide transition-colors",
                active ? "text-brand" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-xl transition-colors",
                  active ? "bg-brand/10" : "",
                )}
              >
                <Icon className="size-4" />
              </span>
              {t(label)}
            </Link>
          );
        })}
      </div>
    </nav>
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
      <div className="container-page grid gap-10 py-12 sm:py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-5">
          <Logo onDark />
          <p className="max-w-xs text-sm leading-relaxed text-navy-muted">
            {t("home.heroSubtitle")}
          </p>
          {socials.length > 0 && (
            <div className="flex flex-wrap gap-2">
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
            © {new Date().getFullYear()} {c("church_name") || "Haramaya Bate MKC Church"}.{" "}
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
      <Header />
      {/* pb-16 on mobile so the bottom nav doesn't overlap content */}
      <main className="flex-1 pb-16 lg:pb-0">{children}</main>
      <Footer />
      <MobileBottomNav />
      <VersePopup />
    </div>
  );
}
