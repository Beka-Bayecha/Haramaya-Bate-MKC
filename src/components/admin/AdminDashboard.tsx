import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowDownToLine,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  FileText,
  HandHeart,
  Images,
  Languages,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageCircle,
  Mic2,
  Newspaper,
  Pencil,
  Plus,
  Radio,
  Search,
  Shield,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TranslationManager } from "@/components/admin/TranslationManager";
import { supabase } from "@/integrations/supabase/client";
import { resolveChurchImageUrl } from "@/lib/content";
import { ADMIN_REPLY_AUTHOR } from "@/lib/engagement.functions";
import { getAdminTeam, manageAdminTeam } from "@/lib/admin.functions";
import type { Database } from "@/integrations/supabase/types";

type Role = Database["public"]["Enums"]["app_role"];
type ModuleId =
  | "overview"
  | "pages"
  | "sermons"
  | "events"
  | "ministries"
  | "gallery"
  | "announcements"
  | "prayer"
  | "leadership"
  | "translations"
  | "giving"
  | "team"
  | "community_posts"
  | "weekly_programs"
  | "engagement"
  | "live_sessions";
type CmsTable =
  | "site_pages"
  | "sermons"
  | "events"
  | "ministries"
  | "gallery_images"
  | "announcements"
  | "leaders"
  | "community_posts"
  | "weekly_programs"
  | "live_sessions";
type CmsRecord = { id: string; [key: string]: string | number | boolean | null };
type FieldKind =
  "text" | "textarea" | "url" | "date" | "datetime-local" | "image" | "video" | "audio";
type Field = { key: string; label: string; kind?: FieldKind; required?: boolean };
type TeamMember = { id: string; userId: string; role: Role; email: string };
type CloudinaryUploadResponse = {
  secure_url?: string;
  error?: { message?: string };
};

const OROMO_LOGIN_REFLECTIONS = [
  {
    text: "Yeroo humni keenya laafu, Waaqayyo abdii fi jajjabina nuuf ta'a.",
    reference: "Faarfannaa 46:1 irraa",
  },
  {
    text: "Abdiin Waaqayyoo guyyaa guyyaatti humna haaraa nuuf kenna.",
    reference: "Isaayaas 40:31 irraa",
  },
  {
    text: "Jaalala fi gara-laafinni karaa Kiristoos nu qajeelchu.",
    reference: "Qolosaayis 3:12–14 irraa",
  },
  {
    text: "Yeroo kadhannaa gara Waaqayyootti dhihaannu, nagaan isaa garaa keenya eega.",
    reference: "Filiphisiyus 4:6–7 irraa",
  },
  {
    text: "Waaqayyo hojii gaarii keessatti nu jabeessa; abdii keenya hin gatnu.",
    reference: "Galaatiyaa 6:9 irraa",
  },
];

const SIDEBAR_GROUPS: {
  label: string;
  items: { id: ModuleId; label: string; icon: LucideIcon; adminOnly?: boolean }[];
}[] = [
  {
    label: "Content",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "pages", label: "Pages", icon: FileText },
      { id: "sermons", label: "Sermons", icon: Mic2 },
      { id: "events", label: "Events", icon: CalendarDays },
      { id: "ministries", label: "Ministries", icon: HandHeart },
      { id: "gallery", label: "Gallery", icon: Images },
      { id: "leadership", label: "Leadership", icon: Users },
      { id: "live_sessions", label: "Live Stream", icon: Radio },
    ],
  },
  {
    label: "Community",
    items: [
      { id: "announcements", label: "Announcements", icon: Megaphone },
      { id: "community_posts", label: "Community Posts", icon: Newspaper },
      { id: "weekly_programs", label: "Weekly Program", icon: Bell },
    ],
  },
  {
    label: "Engagement",
    items: [
      { id: "engagement", label: "Post engagement", icon: MessageCircle },
      { id: "prayer", label: "Prayer requests", icon: BookOpen, adminOnly: true },
      { id: "giving", label: "Giving", icon: CircleDollarSign, adminOnly: true },
    ],
  },
  {
    label: "Settings",
    items: [
      { id: "translations", label: "Translations", icon: Languages },
      { id: "team", label: "Team & access", icon: Shield, adminOnly: true },
    ],
  },
];

// Flat list kept for allowedSidebar filtering
const SIDEBAR = SIDEBAR_GROUPS.flatMap((g) => g.items);

const CONTENT_TABLES: Partial<Record<ModuleId, CmsTable>> = {
  pages: "site_pages",
  sermons: "sermons",
  events: "events",
  ministries: "ministries",
  gallery: "gallery_images",
  announcements: "announcements",
  leadership: "leaders",
  community_posts: "community_posts",
  weekly_programs: "weekly_programs",
  live_sessions: "live_sessions",
};

const TRANSLATED_FIELDS: Field[] = [
  { key: "title_en", label: "English title", required: true },
  { key: "title_om", label: "Afaan Oromo title" },
  { key: "title_am", label: "Amharic title" },
  { key: "description_en", label: "English description", kind: "textarea" },
  { key: "description_om", label: "Afaan Oromo description", kind: "textarea" },
  { key: "description_am", label: "Amharic description", kind: "textarea" },
];

const MODULE_FIELDS: Partial<Record<ModuleId, Field[]>> = {
  pages: [
    { key: "slug_en", label: "English URL slug", required: true },
    { key: "slug_om", label: "Afaan Oromo URL slug" },
    { key: "slug_am", label: "Amharic URL slug" },
    { key: "title_en", label: "English title", required: true },
    { key: "title_om", label: "Afaan Oromo title" },
    { key: "title_am", label: "Amharic title" },
    { key: "body_en", label: "English page content", kind: "textarea" },
    { key: "body_om", label: "Afaan Oromo page content", kind: "textarea" },
    { key: "body_am", label: "Amharic page content", kind: "textarea" },
  ],
  sermons: [
    ...TRANSLATED_FIELDS,
    { key: "speaker", label: "Preacher" },
    { key: "bible_reference", label: "Bible reference" },
    { key: "category", label: "Category" },
    { key: "sermon_date", label: "Sermon date", kind: "date" },
    { key: "image_url", label: "Thumbnail", kind: "image" },
    { key: "audio_url", label: "Audio file", kind: "audio" },
    { key: "video_url", label: "Video URL or upload", kind: "video" },
  ],
  events: [
    ...TRANSLATED_FIELDS,
    { key: "location", label: "Location" },
    { key: "starts_at", label: "Starts", kind: "datetime-local", required: true },
    { key: "ends_at", label: "Ends", kind: "datetime-local" },
    { key: "image_url", label: "Event image", kind: "image" },
  ],
  ministries: [
    ...TRANSLATED_FIELDS,
    { key: "leader_id", label: "Ministry leader" },
    { key: "image_url", label: "Ministry image", kind: "image" },
  ],
  gallery: [
    ...TRANSLATED_FIELDS,
    { key: "album", label: "Album" },
    { key: "media_type", label: "Media type" },
    { key: "image_url", label: "Photo or video URL", kind: "image" },
  ],
  announcements: [
    ...TRANSLATED_FIELDS,
    { key: "published_at", label: "Publish from", kind: "datetime-local" },
    { key: "expires_at", label: "Unpublish after", kind: "datetime-local" },
    { key: "image_url", label: "Image", kind: "image" },
  ],
  leadership: [
    { key: "title_en", label: "Full name (English)", required: true },
    { key: "title_om", label: "Full name (Afaan Oromo)" },
    { key: "title_am", label: "Full name (Amharic)" },
    { key: "description_en", label: "English description", kind: "textarea" },
    { key: "description_om", label: "Afaan Oromo description", kind: "textarea" },
    { key: "description_am", label: "Amharic description", kind: "textarea" },
    { key: "role_en", label: "English position" },
    { key: "role_om", label: "Afaan Oromo position" },
    { key: "role_am", label: "Amharic position" },
    { key: "phone", label: "Phone number" },
    { key: "email", label: "Email address" },
    { key: "image_url", label: "Portrait", kind: "image" },
  ],
  community_posts: [
    { key: "title_en", label: "Category / title (English)", required: true },
    { key: "title_om", label: "Category / title (Afaan Oromo)" },
    { key: "title_am", label: "Category / title (Amharic)" },
    { key: "description_en", label: "English description", kind: "textarea" },
    { key: "description_om", label: "Afaan Oromo description", kind: "textarea" },
    { key: "description_am", label: "Amharic description", kind: "textarea" },
    { key: "author", label: "Author name" },
    { key: "posted_date", label: "Post date", kind: "date" },
    { key: "image_url", label: "Cover image", kind: "image" },
  ],
  weekly_programs: [
    ...TRANSLATED_FIELDS,
    { key: "day_of_week", label: "Day of week (e.g. Sunday)" },
    { key: "program_time", label: "Time (e.g. 9:00 AM)" },
    { key: "location", label: "Location" },
    { key: "image_url", label: "Image", kind: "image" },
  ],
  live_sessions: [
    { key: "title_en", label: "Session title (English)", required: true },
    { key: "title_om", label: "Session title (Afaan Oromo)" },
    { key: "title_am", label: "Session title (Amharic)" },
    { key: "description_en", label: "Description (English)", kind: "textarea" },
    { key: "description_om", label: "Description (Afaan Oromo)", kind: "textarea" },
    { key: "description_am", label: "Description (Amharic)", kind: "textarea" },
    {
      key: "stream_url",
      label: "Stream link (Google Meet, YouTube, etc.)",
      kind: "url",
      required: true,
    },
    { key: "scheduled_at", label: "Scheduled date & time", kind: "datetime-local" },
  ],
};

function isTextValue(value: unknown): value is string | number | boolean | null {
  return (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  );
}

/** Default category chips offered when creating a community post. */
const COMMUNITY_CATEGORIES: { en: string; om: string; am: string; hint: string }[] = [
  {
    en: "Church Community",
    om: "Hawaasa Waldaa",
    am: "የቤተ ክርስቲያን ማኅበረሰብ",
    hint: "Church announcements and updates",
  },
  {
    en: "Faith & Fellowship",
    om: "Amantii fi Tokkummaa Obbolummaa",
    am: "እምነትና ኅብረት",
    hint: "Spiritual encouragement and unity",
  },
  {
    en: "Life Together",
    om: "Jireenya Waliin",
    am: "አብረን መኖር",
    hint: "Everyday church life and activities",
  },
  {
    en: "Prayer Requests",
    om: "Gaaffii Kadhannaa",
    am: "የጸሎት ጥያቄ",
    hint: "Prayer needs and support",
  },
  {
    en: "Voices of Faith",
    om: "Sagalee Amantii",
    am: "የእምነት ድምጾች",
    hint: "Personal testimonies",
  },
  {
    en: "Moments of Grace",
    om: "Daqiiqaa Garaa-laafaa",
    am: "የጸጋ ጊዜዎች",
    hint: "Inspirational messages and experiences",
  },
  {
    en: "Faith Connect",
    om: "Qunnamsiisa Amantii",
    am: "እምነት መገናኛ",
    hint: "Questions and conversations",
  },
  {
    en: "Our Church Family",
    om: "Maatii Waldaa Keenya",
    am: "የቤተ ክርስቲያናችን ቤተሰብ",
    hint: "Church events, photos and memories",
  },
];

function normalizeRecord(record: object): CmsRecord {
  const normalized: CmsRecord = { id: "" };
  for (const [key, value] of Object.entries(record)) {
    if (isTextValue(value)) normalized[key] = value;
  }
  return normalized;
}

function valueAsText(record: CmsRecord, key: string): string {
  const value = record[key];
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function readableDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.valueOf() - offset).toISOString().slice(0, 16);
}

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

function csvCell(value: string | number | null): string {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export function AdminDashboard() {
  const queryClient = useQueryClient();
  const [reflectionIndex, setReflectionIndex] = useState(0);
  const [session, setSession] =
    useState<Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"]>(null);
  const [access, setAccess] = useState<"checking" | "signed-out" | "denied" | "ready" | "error">(
    "checking",
  );
  const [role, setRole] = useState<Role | null>(null);
  const [section, setSection] = useState<ModuleId>("overview");
  const [search, setSearch] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [records, setRecords] = useState<CmsRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [published, setPublished] = useState(false);
  const [leaders, setLeaders] = useState<CmsRecord[]>([]);
  const [prayers, setPrayers] = useState<CmsRecord[]>([]);
  const [verifiedDonations, setVerifiedDonations] = useState<CmsRecord[]>([]);
  const [activity, setActivity] = useState<CmsRecord[]>([]);
  const [engagementPosts, setEngagementPosts] = useState<CmsRecord[]>([]);
  const [engagementComments, setEngagementComments] = useState<CmsRecord[]>([]);
  const [engagementCounts, setEngagementCounts] = useState<Record<string, Record<string, number>>>(
    {},
  );
  const [memberEvents, setMemberEvents] = useState<CmsRecord[]>([]);
  const [eventsSeenAt, setEventsSeenAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      setEventsSeenAt(window.localStorage.getItem("mkc-admin-events-seen"));
    } catch {
      setEventsSeenAt(null);
    }
  }, []);

  const unseenEvents = useMemo(
    () =>
      memberEvents.filter(
        (event) => !eventsSeenAt || valueAsText(event, "created_at") > eventsSeenAt,
      ),
    [memberEvents, eventsSeenAt],
  );

  function markEventsSeen() {
    const latest = memberEvents
      .map((event) => valueAsText(event, "created_at"))
      .sort()
      .at(-1);
    const stamp = latest ?? new Date().toISOString();
    setEventsSeenAt(stamp);
    try {
      window.localStorage.setItem("mkc-admin-events-seen", stamp);
    } catch {
      // Private mode: read state resets next visit.
    }
  }
  const [stats, setStats] = useState({
    sermons: 0,
    events: 0,
    announcements: 0,
    gallery: 0,
    prayers: 0,
  });
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("editor");

  useEffect(() => {
    setReflectionIndex(Math.floor(Math.random() * OROMO_LOGIN_REFLECTIONS.length));
  }, []);

  const safeReflection = OROMO_LOGIN_REFLECTIONS[reflectionIndex] ?? OROMO_LOGIN_REFLECTIONS[0]!;

  const checkAccess = useCallback(async (userId: string | null) => {
    if (!userId) {
      setRole(null);
      setAccess("signed-out");
      return;
    }

    setAccess("checking");
    try {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .in("role", ["admin", "editor"]);
      if (error) throw error;
      const roles = data?.map((row) => row.role) ?? [];
      const assignedRole = roles.includes("admin")
        ? "admin"
        : roles.includes("editor")
          ? "editor"
          : null;
      setRole(assignedRole);
      setAccess(assignedRole ? "ready" : "denied");
    } catch (error) {
      console.error("Could not verify dashboard permissions", error);
      setRole(null);
      setAccess("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error("Could not restore dashboard session", error);
          setAccess("error");
          return;
        }
        setSession(data.session);
        void checkAccess(data.session?.user.id ?? null);
      })
      .catch((error: unknown) => {
        console.error("Could not restore dashboard session", error);
        if (active) setAccess("error");
      });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      window.setTimeout(() => {
        if (active) void checkAccess(nextSession?.user.id ?? null);
      }, 0);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [checkAccess]);

  const refreshRecords = useCallback(async () => {
    const table = CONTENT_TABLES[section];
    if (!table || access !== "ready") return;
    setLoadingRecords(true);
    setRecordError("");
    try {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      setRecords((data ?? []).map(normalizeRecord));

      if (section === "ministries") {
        const { data: leaderRows, error: leaderError } = await supabase
          .from("leaders")
          .select("id,title_en")
          .order("sort_order");
        if (leaderError) throw leaderError;
        setLeaders((leaderRows ?? []).map(normalizeRecord));
      }
    } catch (error) {
      console.error(`Could not load ${section}`, error);
      setRecordError(
        "Content could not be loaded. Check your connection and permissions, then try again.",
      );
      setRecords([]);
    } finally {
      setLoadingRecords(false);
    }
  }, [access, section]);

  const refreshOverview = useCallback(async () => {
    if (access !== "ready") return;
    try {
      const now = new Date().toISOString();
      const [sermons, events, announcements, gallery, prayerRows, activityRows, memberEventRows] =
        await Promise.all([
          supabase
            .from("sermons")
            .select("id", { count: "exact", head: true })
            .eq("published", true),
          supabase
            .from("events")
            .select("id", { count: "exact", head: true })
            .eq("published", true)
            .gte("starts_at", now),
          supabase
            .from("announcements")
            .select("id", { count: "exact", head: true })
            .eq("published", true),
          supabase
            .from("gallery_images")
            .select("id", { count: "exact", head: true })
            .eq("published", true),
          role === "admin"
            ? supabase
                .from("prayer_requests")
                .select("id", { count: "exact", head: true })
                .eq("status", "pending")
            : Promise.resolve({ count: null, error: null }),
          supabase
            .from("admin_activity")
            .select("id,table_name,record_id,action,created_at")
            .order("created_at", { ascending: false })
            .limit(10),
          supabase
            .from("member_events")
            .select("id,kind,user_email,user_id,detail,created_at")
            .order("created_at", { ascending: false })
            .limit(50),
        ]);
      const failed = [
        sermons,
        events,
        announcements,
        gallery,
        prayerRows,
        activityRows,
        memberEventRows,
      ].find((result) => result.error);
      if (failed?.error) throw failed.error;
      setStats({
        sermons: sermons.count ?? 0,
        events: events.count ?? 0,
        announcements: announcements.count ?? 0,
        gallery: gallery.count ?? 0,
        prayers: prayerRows.count ?? 0,
      });
      setActivity((activityRows.data ?? []).map(normalizeRecord));
      setMemberEvents((memberEventRows.data ?? []).map(normalizeRecord));
    } catch (error) {
      console.error("Could not load dashboard overview", error);
      setRecordError(
        "Overview data could not be loaded. Check your database migration and permissions.",
      );
    }
  }, [access, role]);

  const refreshPrivateModules = useCallback(async () => {
    if (access !== "ready" || role !== "admin") return;
    try {
      const { data, error } = await supabase
        .from("prayer_requests")
        .select("id,name,email,phone,message,is_confidential,lang,status,created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      setPrayers((data ?? []).map(normalizeRecord));
    } catch (error) {
      console.error("Could not load private prayer requests", error);
      setRecordError("Private prayer requests could not be loaded.");
      setPrayers([]);
    }
  }, [access, role]);

  const refreshTeam = useCallback(async () => {
    if (access !== "ready" || role !== "admin") return;
    try {
      setTeam(await getAdminTeam());
    } catch (error) {
      console.error("Could not load dashboard team", error);
      setRecordError("Team access could not be loaded.");
    }
  }, [access, role]);

  const refreshEngagement = useCallback(async () => {
    if (access !== "ready") return;
    setLoadingRecords(true);
    try {
      const [posts, comments, reactions] = await Promise.all([
        supabase
          .from("community_posts")
          .select("id,title_en,published,updated_at")
          .order("updated_at", { ascending: false })
          .limit(200),
        supabase
          .from("post_comments")
          .select(
            "id,post_id,parent_comment_id,is_admin_reply,author,user_email,user_id,body,created_at",
          )
          .order("created_at", { ascending: false })
          .limit(500),
        supabase.from("post_reactions").select("post_id,emoji").limit(5000),
      ]);
      const failed = [posts, comments, reactions].find((result) => result.error);
      if (failed?.error) throw failed.error;
      setEngagementPosts((posts.data ?? []).map(normalizeRecord));
      setEngagementComments((comments.data ?? []).map(normalizeRecord));
      const counts: Record<string, Record<string, number>> = {};
      for (const row of reactions.data ?? []) {
        const perPost = (counts[row.post_id] ??= {});
        perPost[row.emoji] = (perPost[row.emoji] ?? 0) + 1;
      }
      setEngagementCounts(counts);
    } catch (error) {
      console.error("Could not load post engagement", error);
      setRecordError("Post engagement could not be loaded. Apply the engagement migrations.");
    } finally {
      setLoadingRecords(false);
    }
  }, [access]);

  useEffect(() => {
    setNotice("");
    setRecordError("");
    if (section === "overview") void refreshOverview();
    if (CONTENT_TABLES[section]) void refreshRecords();
    if (section === "engagement") void refreshEngagement();
    if (section === "prayer") void refreshPrivateModules();
    if (section === "team") void refreshTeam();
    if (section === "giving" && access === "ready" && role === "admin") {
      void supabase
        .from("donation_transactions")
        .select(
          "id,provider,provider_reference,amount,currency,donor_name,status,verified_at,created_at",
        )
        .eq("status", "verified")
        .order("verified_at", { ascending: false })
        .then(({ data, error }) => {
          if (error) {
            console.error("Could not load verified giving records", error);
            setRecordError("Verified giving records could not be loaded.");
            return;
          }
          setVerifiedDonations((data ?? []).map(normalizeRecord));
        });
    }
  }, [
    access,
    role,
    section,
    refreshOverview,
    refreshRecords,
    refreshPrivateModules,
    refreshTeam,
    refreshEngagement,
  ]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return records;
    return records.filter((record) =>
      Object.values(record).some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      ),
    );
  }, [records, search]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setLoginError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) throw error;
      setLoginPassword("");
    } catch (error) {
      console.error("Dashboard sign-in failed", error);
      setLoginError("Sign-in failed. Check your email and password.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error("Dashboard sign-out failed", error);
      setNotice("Could not sign out. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function startCreate() {
    setEditingId(null);
    setDraft({});
    setPublished(false);
    setFormOpen(true);
    setRecordError("");
  }

  function closeForm() {
    setEditingId(null);
    setDraft({});
    setPublished(false);
    setFormOpen(false);
  }

  function startEdit(record: CmsRecord) {
    const values: Record<string, string> = {};
    for (const field of MODULE_FIELDS[section] ?? []) {
      const value = record[field.key];
      values[field.key] =
        typeof value === "string" && field.kind === "datetime-local"
          ? toLocalDateTime(value)
          : value === null || value === undefined
            ? ""
            : String(value);
    }
    setEditingId(record.id);
    setDraft(values);
    setPublished(record["published"] === true);
    setFormOpen(true);
    setRecordError("");
  }

  function textValue(key: string): string {
    return (draft[key] ?? "").trim();
  }

  function dateValue(key: string): string | null {
    const value = textValue(key);
    return value ? new Date(value).toISOString() : null;
  }

  async function persistRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const table = CONTENT_TABLES[section];
    if (!table) return;
    if (!textValue("title_en")) {
      setRecordError(
        section === "gallery"
          ? "Please enter an album/title name (English) so the photos can be labelled."
          : "Please enter an English title.",
      );
      return;
    }

    setBusy(true);
    setRecordError("");
    try {
      switch (table) {
        case "site_pages": {
          const englishSlug =
            slugify(textValue("slug_en") || textValue("title_en")) || `page-${Date.now()}`;
          const payload: Database["public"]["Tables"]["site_pages"]["Insert"] = {
            slug_en: englishSlug,
            slug_om: slugify(textValue("slug_om") || textValue("title_om")) || englishSlug,
            slug_am: slugify(textValue("slug_am") || textValue("title_am")) || englishSlug,
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            body_en: textValue("body_en"),
            body_om: textValue("body_om"),
            body_am: textValue("body_am"),
            published,
            published_at: published ? new Date().toISOString() : null,
          };
          const result = editingId
            ? await supabase.from("site_pages").update(payload).eq("id", editingId)
            : await supabase.from("site_pages").insert(payload);
          if (result.error) throw result.error;
          break;
        }
        case "sermons": {
          const payload: Database["public"]["Tables"]["sermons"]["Insert"] = {
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            description_en: textValue("description_en"),
            description_om: textValue("description_om"),
            description_am: textValue("description_am"),
            speaker: textValue("speaker"),
            bible_reference: textValue("bible_reference"),
            category: textValue("category"),
            sermon_date: textValue("sermon_date") || null,
            image_url: textValue("image_url") || null,
            audio_url: textValue("audio_url") || null,
            video_url: textValue("video_url") || null,
            published,
          };
          const result = editingId
            ? await supabase.from("sermons").update(payload).eq("id", editingId)
            : await supabase.from("sermons").insert(payload);
          if (result.error) throw result.error;
          break;
        }
        case "events": {
          const payload: Database["public"]["Tables"]["events"]["Insert"] = {
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            description_en: textValue("description_en"),
            description_om: textValue("description_om"),
            description_am: textValue("description_am"),
            location: textValue("location"),
            starts_at: dateValue("starts_at"),
            ends_at: dateValue("ends_at"),
            image_url: textValue("image_url") || null,
            published,
          };
          const result = editingId
            ? await supabase.from("events").update(payload).eq("id", editingId)
            : await supabase.from("events").insert(payload);
          if (result.error) throw result.error;
          break;
        }
        case "ministries": {
          const payload: Database["public"]["Tables"]["ministries"]["Insert"] = {
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            description_en: textValue("description_en"),
            description_om: textValue("description_om"),
            description_am: textValue("description_am"),
            leader_id: textValue("leader_id") || null,
            image_url: textValue("image_url") || null,
            published,
          };
          const result = editingId
            ? await supabase.from("ministries").update(payload).eq("id", editingId)
            : await supabase.from("ministries").insert(payload);
          if (result.error) throw result.error;
          break;
        }
        case "gallery_images": {
          const rawUrls = textValue("image_url");
          const imageUrls = rawUrls
            ? rawUrls
                .split(",")
                .map((u) => u.trim())
                .filter(Boolean)
            : [];
          if (editingId) {
            // Editing: update the first URL only (single record)
            const payload: Database["public"]["Tables"]["gallery_images"]["Insert"] = {
              title_en: textValue("title_en"),
              title_om: textValue("title_om"),
              title_am: textValue("title_am"),
              description_en: textValue("description_en"),
              description_om: textValue("description_om"),
              description_am: textValue("description_am"),
              album: textValue("album") || "General",
              media_type: textValue("media_type") || "image",
              image_url: imageUrls[0] ?? null,
              published,
            };
            const result = await supabase
              .from("gallery_images")
              .update(payload)
              .eq("id", editingId);
            if (result.error) throw result.error;
          } else {
            // Creating: insert one record per uploaded image (or one blank if no images)
            const urlsToInsert = imageUrls.length > 0 ? imageUrls : [null];
            const inserts = urlsToInsert.map((url, idx) => ({
              title_en: textValue("title_en"),
              title_om: textValue("title_om"),
              title_am: textValue("title_am"),
              description_en: textValue("description_en"),
              description_om: textValue("description_om"),
              description_am: textValue("description_am"),
              album: textValue("album") || "General",
              media_type: textValue("media_type") || "image",
              image_url: url,
              sort_order: idx,
              published,
            }));
            const result = await supabase.from("gallery_images").insert(inserts);
            if (result.error) throw result.error;
          }
          break;
        }
        case "announcements": {
          const payload: Database["public"]["Tables"]["announcements"]["Insert"] = {
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            description_en: textValue("description_en"),
            description_om: textValue("description_om"),
            description_am: textValue("description_am"),
            published_at: dateValue("published_at"),
            expires_at: dateValue("expires_at"),
            image_url: textValue("image_url") || null,
            published,
          };
          const result = editingId
            ? await supabase.from("announcements").update(payload).eq("id", editingId)
            : await supabase.from("announcements").insert(payload);
          if (result.error) throw result.error;
          break;
        }
        case "leaders": {
          const payload: Database["public"]["Tables"]["leaders"]["Insert"] = {
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            description_en: textValue("description_en"),
            description_om: textValue("description_om"),
            description_am: textValue("description_am"),
            role_en: textValue("role_en"),
            role_om: textValue("role_om"),
            role_am: textValue("role_am"),
            phone: textValue("phone"),
            email: textValue("email"),
            image_url: textValue("image_url") || null,
            published,
          };
          const result = editingId
            ? await supabase.from("leaders").update(payload).eq("id", editingId)
            : await supabase.from("leaders").insert(payload);
          if (result.error) throw result.error;
          break;
        }
        case "community_posts": {
          const payload: Database["public"]["Tables"]["community_posts"]["Insert"] = {
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            description_en: textValue("description_en"),
            description_om: textValue("description_om"),
            description_am: textValue("description_am"),
            author: textValue("author"),
            posted_date: textValue("posted_date") || null,
            image_url: textValue("image_url") || null,
            published,
          };
          const result = editingId
            ? await supabase.from("community_posts").update(payload).eq("id", editingId)
            : await supabase.from("community_posts").insert(payload);
          if (result.error) throw result.error;
          break;
        }
        case "weekly_programs": {
          const payload: Database["public"]["Tables"]["weekly_programs"]["Insert"] = {
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            description_en: textValue("description_en"),
            description_om: textValue("description_om"),
            description_am: textValue("description_am"),
            day_of_week: textValue("day_of_week"),
            program_time: textValue("program_time"),
            location: textValue("location"),
            image_url: textValue("image_url") || null,
            published,
          };
          const result = editingId
            ? await supabase.from("weekly_programs").update(payload).eq("id", editingId)
            : await supabase.from("weekly_programs").insert(payload);
          if (result.error) throw result.error;
          break;
        }
        case "live_sessions": {
          if (!textValue("stream_url")) {
            setRecordError("Please enter a stream link (Google Meet or YouTube URL).");
            setBusy(false);
            return;
          }
          const payload: Database["public"]["Tables"]["live_sessions"]["Insert"] = {
            title_en: textValue("title_en"),
            title_om: textValue("title_om"),
            title_am: textValue("title_am"),
            description_en: textValue("description_en"),
            description_om: textValue("description_om"),
            description_am: textValue("description_am"),
            stream_url: textValue("stream_url"),
            scheduled_at: dateValue("scheduled_at"),
            is_live: false,
            published,
          };
          const result = editingId
            ? await supabase.from("live_sessions").update(payload).eq("id", editingId)
            : await supabase.from("live_sessions").insert(payload);
          if (result.error) throw result.error;
          break;
        }
      }
      const galleryCount =
        section === "gallery" && !editingId
          ? Math.max(1, textValue("image_url").split(",").filter(Boolean).length)
          : 0;
      setNotice(
        editingId
          ? "Changes saved."
          : galleryCount > 0
            ? `${galleryCount} photo(s) added to gallery.`
            : "Content created.",
      );
      closeForm();
      await refreshRecords();
      void queryClient.invalidateQueries({ queryKey: ["public-data"] });
      void refreshOverview();
    } catch (error) {
      console.error("Could not save dashboard content", { table, error });
      setRecordError(
        "Could not save this item. Check required fields and database migration status.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function deleteRecord(record: CmsRecord) {
    const table = CONTENT_TABLES[section];
    if (!table || !window.confirm("Delete this item? This cannot be undone.")) return;
    setBusy(true);
    setRecordError("");
    try {
      const { error } = await supabase.from(table).delete().eq("id", record.id);
      if (error) throw error;
      setNotice("Item deleted.");
      await refreshRecords();
      void queryClient.invalidateQueries({ queryKey: ["public-data"] });
      void refreshOverview();
    } catch (error) {
      console.error("Could not delete dashboard content", { table, id: record.id, error });
      setRecordError("Could not delete this item. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleLive(record: CmsRecord) {
    const nextLive = record["is_live"] !== true;
    setBusy(true);
    setRecordError("");
    try {
      const { error } = await supabase
        .from("live_sessions")
        .update({ is_live: nextLive, published: true })
        .eq("id", record.id);
      if (error) throw error;
      setNotice(
        nextLive
          ? "Session is now LIVE. It is visible on the website."
          : "Session marked as ended.",
      );
      await refreshRecords();
      void queryClient.invalidateQueries({ queryKey: ["public-data"] });
    } catch (err) {
      console.error("Could not toggle live status", err);
      setRecordError("Could not update the live status. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function updatePrayer(id: string, status: string) {
    setBusy(true);
    setRecordError("");
    try {
      const { error } = await supabase
        .from("prayer_requests")
        .update({ status, handled: status === "handled" })
        .eq("id", id);
      if (error) throw error;
      setPrayers((current) =>
        current.map((request) => (request.id === id ? { ...request, status } : request)),
      );
      void refreshOverview();
      setNotice("Prayer request status updated.");
    } catch (error) {
      console.error("Could not update prayer request status", { id, error });
      setRecordError("Could not update the prayer request.");
    } finally {
      setBusy(false);
    }
  }

  async function submitEngagementReply(parentCommentId: string, postId: string, body: string) {
    if (!session?.user) return;
    setBusy(true);
    setRecordError("");
    try {
      const { error } = await supabase.from("post_comments").insert({
        post_id: postId,
        parent_comment_id: parentCommentId,
        author: ADMIN_REPLY_AUTHOR,
        user_id: session.user.id,
        user_email: session.user.email ?? "",
        body,
        is_admin_reply: true,
      });
      if (error) throw error;
      setNotice("Reply posted. It is now visible on the community post.");
      await refreshEngagement();
      void queryClient.invalidateQueries({ queryKey: ["public-data"] });
    } catch (error) {
      console.error("Could not post engagement reply", { parentCommentId, error });
      setRecordError("The reply could not be posted. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteEngagementComment(id: string) {
    if (!window.confirm("Delete this comment and its replies? This cannot be undone.")) return;
    setBusy(true);
    setRecordError("");
    try {
      const { error } = await supabase.from("post_comments").delete().eq("id", id);
      if (error) throw error;
      setNotice("Comment deleted.");
      await refreshEngagement();
      void queryClient.invalidateQueries({ queryKey: ["public-data"] });
    } catch (error) {
      console.error("Could not delete engagement comment", { id, error });
      setRecordError("The comment could not be deleted. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadMedia(field: Field, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      setRecordError("Files must be 100 MB or smaller.");
      return;
    }
    const allowed =
      field.kind === "audio"
        ? ["audio/mpeg", "audio/mp4", "audio/wav"]
        : field.kind === "video"
          ? ["video/mp4"]
          : ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      setRecordError(`Unsupported file type: ${file.type || "unknown"}.`);
      return;
    }
    const cloudName = import.meta.env["VITE_CLOUDINARY_CLOUD_NAME"]?.trim();
    const uploadPreset = import.meta.env["VITE_CLOUDINARY_UPLOAD_PRESET"]?.trim();
    if (!cloudName || !uploadPreset) {
      setRecordError(
        "Cloudinary uploads are not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.",
      );
      return;
    }

    setBusy(true);
    setRecordError("");
    try {
      const resourceType = field.kind === "image" ? "image" : "video";
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`,
        { method: "POST", body: formData },
      );
      const result = (await response.json()) as CloudinaryUploadResponse;
      if (!response.ok) {
        throw new Error(result.error?.message || `Cloudinary returned HTTP ${response.status}`);
      }
      const secureUrl = result.secure_url;
      if (!secureUrl) {
        throw new Error("Cloudinary response did not include a secure media URL");
      }

      setDraft((current) => {
        // Handle gallery multi-slot upload: image_url_slot_N → merge into image_url CSV
        const slotMatch = field.key.match(/^image_url_slot_(\d)$/);
        if (slotMatch) {
          const slotIndex = parseInt(slotMatch[1] ?? "0", 10);
          const existing = (current["image_url"] ?? "")
            .split(",")
            .map((u) => u.trim())
            .filter(Boolean);
          const slots = Array.from({ length: 5 }, (_, i) => existing[i] ?? "");
          slots[slotIndex] = secureUrl;
          const merged = slots.filter(Boolean).join(",");
          return { ...current, image_url: merged };
        }
        return { ...current, [field.key]: secureUrl };
      });
      setNotice(`${field.label} uploaded.`);
    } catch (error) {
      console.error("Could not upload dashboard media to Cloudinary", error);
      setRecordError(
        error instanceof Error
          ? `Cloudinary upload failed: ${error.message}`
          : "Cloudinary upload failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function loadPrayerRecords() {
    setBusy(true);
    await refreshPrivateModules();
    setBusy(false);
  }

  async function handleTeamSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setRecordError("");
    try {
      await manageAdminTeam({
        data: { action: "assign", email: inviteEmail.trim(), role: inviteRole },
      });
      setInviteEmail("");
      setNotice("Team access assigned. If invited, the user will receive an email.");
      await refreshTeam();
    } catch (error) {
      console.error("Could not assign dashboard access", error);
      setRecordError("Could not invite or assign that account. Confirm the email and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function removeTeamMember(member: TeamMember) {
    if (member.userId === session?.user.id) {
      setRecordError("You cannot remove your own dashboard role.");
      return;
    }
    if (!window.confirm(`Remove ${member.role} access for ${member.email || member.userId}?`))
      return;
    setBusy(true);
    setRecordError("");
    try {
      await manageAdminTeam({
        data: { action: "remove", userId: member.userId, role: member.role },
      });
      setNotice("Role removed.");
      await refreshTeam();
    } catch (error) {
      console.error("Could not remove dashboard role", error);
      setRecordError("Could not remove that role. The last administrator cannot be removed.");
    } finally {
      setBusy(false);
    }
  }

  async function exportDonations() {
    setBusy(true);
    setRecordError("");
    try {
      const { data, error } = await supabase
        .from("donation_transactions")
        .select(
          "provider,provider_reference,amount,currency,donor_name,status,verified_at,created_at",
        )
        .eq("status", "verified")
        .order("verified_at", { ascending: false });
      if (error) throw error;
      const rows = [
        [
          "Provider",
          "Reference",
          "Amount",
          "Currency",
          "Donor",
          "Status",
          "Verified at",
          "Created at",
        ],
        ...(data ?? []).map((row) => [
          row.provider,
          row.provider_reference,
          row.amount,
          row.currency,
          row.donor_name ?? "",
          row.status,
          row.verified_at ?? "",
          row.created_at,
        ]),
      ];
      const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `verified-donations-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Could not export verified donations", error);
      setRecordError("Could not export verified donation records.");
    } finally {
      setBusy(false);
    }
  }

  const allowedSidebar = SIDEBAR.filter((item) => !item.adminOnly || role === "admin");
  const activeItem = SIDEBAR.find((item) => item.id === section) ?? {
    id: "overview" as const,
    label: "Overview",
    icon: LayoutDashboard,
  };
  const ActiveIcon = activeItem.icon;

  if (access === "checking") {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">
        Checking dashboard access…
      </div>
    );
  }

  if (access === "signed-out" || access === "error") {
    return (
      <main className="admin-login-page min-h-screen bg-slate-50 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(26rem,0.95fr)]">
        <section className="admin-login-background relative hidden min-h-screen overflow-hidden px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div
            aria-hidden="true"
            className="admin-login-light admin-login-light-one pointer-events-none absolute -left-20 top-1/4 size-80 rounded-full"
          />
          <div
            aria-hidden="true"
            className="admin-login-light admin-login-light-two pointer-events-none absolute -bottom-24 right-10 size-96 rounded-full"
          />
          <div
            aria-hidden="true"
            className="admin-login-orbit pointer-events-none absolute -right-36 -top-32 size-[30rem] rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="admin-login-orbit admin-login-orbit-delayed pointer-events-none absolute -bottom-48 -left-36 size-[34rem] rounded-full border border-white/10"
          />
          <div className="admin-login-enter relative flex items-center gap-4">
            <span className="admin-login-logo grid size-14 place-items-center rounded-2xl">
              <img src="/MKC Logo.png" alt="" className="size-full object-contain" />
            </span>
            <div>
              <p className="font-display text-lg font-bold tracking-tight">Harayama Bate MKC</p>
              <p className="text-sm text-blue-100/80">Church administration</p>
            </div>
          </div>
          <div className="admin-login-enter admin-login-enter-delayed relative z-10 max-w-xl py-16">
            <span className="admin-login-badge mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-50 backdrop-blur">
              <Shield className="size-3.5" />
              Yaadannoo Macaafa Qulqulluu
            </span>
            <div key={reflectionIndex} className="admin-login-verse">
              <h1 className="max-w-2xl font-display text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
                “{safeReflection.text}”
              </h1>
              <p className="mt-6 text-sm font-semibold tracking-wide text-sky-200">
                {safeReflection.reference}
              </p>
              <p className="mt-8 max-w-lg text-xs leading-5 text-blue-100/65">
                Yaadannoo Afaan Oromootiin qophaa'e; hiika kallattii miti.
              </p>
            </div>
          </div>
          <p className="admin-login-enter admin-login-enter-late relative text-xs text-blue-100/70">
            Harayama Bate MKC Church <span className="px-2">·</span> Administrator access
          </p>
        </section>

        <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-28 -top-32 size-80 rounded-full bg-blue-100/70 blur-3xl lg:hidden"
          />
          <div className="relative w-full max-w-md">
            <div className="admin-login-enter mb-9 flex items-center gap-3 lg:hidden">
              <span className="admin-login-logo grid size-12 place-items-center rounded-2xl">
                <img src="/MKC Logo.png" alt="" className="size-full object-contain" />
              </span>
              <div>
                <p className="font-display font-bold">Harayama Bate MKC</p>
                <p className="text-sm text-muted-foreground">Church administration</p>
              </div>
            </div>

            <Card className="admin-login-card admin-login-enter border-slate-200/80 bg-white/95 shadow-xl shadow-blue-950/5 backdrop-blur">
              <CardHeader className="space-y-4 px-6 pb-2 pt-8 sm:px-8 sm:pt-10">
                <span className="admin-login-shield grid size-11 place-items-center rounded-xl bg-blue-50 text-primary ring-1 ring-blue-100">
                  <Shield className="size-5" />
                </span>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                    Staff sign in
                  </p>
                  <CardTitle className="font-display text-3xl tracking-tight">
                    Welcome back
                  </CardTitle>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Sign in with your authorized church account to continue.
                  </p>
                </div>
              </CardHeader>
              <CardContent className="px-6 pb-8 pt-6 sm:px-8 sm:pb-10">
                {access === "error" && (
                  <p
                    role="alert"
                    className="mb-5 rounded-xl border border-destructive/20 bg-destructive/5 p-3.5 text-sm text-destructive"
                  >
                    Could not verify your account. Check the Supabase connection and try again.
                  </p>
                )}
                {loginError && (
                  <p
                    role="alert"
                    className="mb-5 rounded-xl border border-destructive/20 bg-destructive/5 p-3.5 text-sm text-destructive"
                  >
                    {loginError}
                  </p>
                )}
                <form
                  className="admin-login-form space-y-5"
                  onSubmit={(event) => void signIn(event)}
                >
                  <label className="block space-y-2 text-sm font-medium">
                    Email address
                    <Input
                      type="email"
                      autoComplete="username"
                      required
                      value={loginEmail}
                      onChange={(event) => setLoginEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="admin-login-input h-12 rounded-xl border-slate-200 bg-white px-4"
                    />
                  </label>
                  <label className="block space-y-2 text-sm font-medium">
                    Password
                    <Input
                      type="password"
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(event) => setLoginPassword(event.target.value)}
                      placeholder="Enter your password"
                      className="admin-login-input h-12 rounded-xl border-slate-200 bg-white px-4"
                    />
                  </label>
                  <Button
                    className="admin-login-submit h-12 w-full rounded-xl text-sm font-semibold shadow-md shadow-primary/15"
                    type="submit"
                    disabled={busy}
                  >
                    {busy ? "Signing in…" : "Sign in to dashboard"}
                  </Button>
                </form>
                <div className="mt-7 border-t pt-5">
                  <Link
                    to="/"
                    className="admin-login-return block text-center text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                  >
                    Return to the public website
                  </Link>
                </div>
              </CardContent>
            </Card>
            <p className="admin-login-enter admin-login-enter-late mt-6 text-center text-xs text-muted-foreground">
              Authorized administrators and editors only
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (access === "denied") {
    return (
      <main className="grid min-h-screen place-items-center bg-muted/50 px-4 py-12">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <Shield className="mx-auto size-10 text-destructive" />
            <CardTitle>Access not granted</CardTitle>
            <p className="text-sm text-muted-foreground">
              This account does not have an administrator or editor role.
            </p>
          </CardHeader>
          <CardContent className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => void signOut()} disabled={busy}>
              Sign out
            </Button>
            <Button asChild>
              <Link to="/">Return to site</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40 text-foreground lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="border-b border-navy-foreground/10 bg-navy text-navy-foreground shadow-lg shadow-navy/5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex h-[4.5rem] shrink-0 items-center gap-3 border-b border-navy-foreground/10 px-5">
          <img src="/MKC Logo.png" alt="" className="size-10 rounded-xl object-contain" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight">Harayama Bate MKC</p>
            <p className="mt-0.5 text-xs text-navy-muted">Church administration</p>
          </div>
        </div>
        <nav
          aria-label="Dashboard"
          className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto"
        >
          {/* Mobile: flat list (horizontal scroll, no headings) */}
          <div className="contents lg:hidden">
            {allowedSidebar.map((item) => {
              const Icon = item.icon;
              const selected = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setEditingId(null);
                    setSearch("");
                  }}
                  aria-current={selected ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
                    selected
                      ? "bg-navy-foreground text-navy shadow-soft"
                      : "text-navy-muted hover:bg-navy-foreground/10 hover:text-navy-foreground"
                  }`}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === "prayer" && stats.prayers > 0 && (
                    <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-xs text-white">
                      {stats.prayers}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Desktop: grouped with category labels */}
          <div className="hidden lg:contents">
            {SIDEBAR_GROUPS.map((group) => {
              const visibleItems = group.items.filter(
                (item) => !item.adminOnly || role === "admin",
              );
              if (visibleItems.length === 0) return null;
              return (
                <div key={group.label} className="mb-1">
                  <p className="mb-1 mt-3 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-navy-foreground/35 first:mt-0">
                    {group.label}
                  </p>
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const selected = section === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSection(item.id);
                          setEditingId(null);
                          setSearch("");
                        }}
                        aria-current={selected ? "page" : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
                          selected
                            ? "bg-navy-foreground text-navy shadow-soft"
                            : "text-navy-muted hover:bg-navy-foreground/10 hover:text-navy-foreground"
                        }`}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                        {item.id === "prayer" && stats.prayers > 0 && (
                          <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-xs text-white">
                            {stats.prayers}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </nav>
        <div className="hidden shrink-0 border-t border-navy-foreground/10 p-4 lg:block">
          <p className="truncate text-xs text-navy-muted">{session?.user.email}</p>
          <p className="mt-1.5 inline-flex rounded-full bg-navy-foreground/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-navy-foreground">
            {role}
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex min-h-[4.5rem] items-center justify-between gap-4 border-b bg-background/85 px-4 shadow-sm shadow-navy/5 backdrop-blur-xl sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
              <ActiveIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight">{activeItem.label}</p>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Harayama Bate MKC <span className="px-1 text-border">/</span> Admin workspace
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {section !== "overview" &&
              section !== "translations" &&
              section !== "team" &&
              section !== "giving" &&
              section !== "prayer" &&
              section !== "engagement" && (
                <label className="relative hidden w-52 md:block">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search content"
                    className="h-10 rounded-xl bg-muted/40 pl-9"
                  />
                </label>
              )}
            <DropdownMenu onOpenChange={(open) => open && markEventsSeen()}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
                  <Bell className="size-4" />
                  {(unseenEvents.length > 0 || (role === "admin" && stats.prayers > 0)) && (
                    <span className="absolute right-1 top-1 size-2 rounded-full bg-destructive" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 rounded-2xl p-2">
                <p className="px-2 pb-2 pt-1 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Member notifications
                </p>
                {memberEvents.length === 0 ? (
                  <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                    No member activity recorded yet.
                  </p>
                ) : (
                  memberEvents.slice(0, 10).map((event) => {
                    const kind = valueAsText(event, "kind");
                    const label =
                      kind === "member_signup"
                        ? "New member signed up"
                        : kind === "member_login"
                          ? "Member signed in"
                          : kind === "member_logout"
                            ? "Member signed out"
                            : kind === "member_reaction"
                              ? "Member reacted"
                              : kind === "member_comment"
                                ? "New member comment"
                                : kind === "staff_reply"
                                  ? "Staff reply posted"
                                  : kind;
                    const email = valueAsText(event, "user_email");
                    const detail = valueAsText(event, "detail");
                    const isNew = unseenEvents.some((item) => item.id === event.id);
                    return (
                      <DropdownMenuItem
                        key={event.id}
                        className="items-start gap-2 rounded-xl px-2 py-2"
                      >
                        <span
                          className={`mt-1.5 size-2 shrink-0 rounded-full ${
                            isNew ? "bg-destructive" : "bg-muted-foreground/30"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">{label}</span>
                          {email && (
                            <span className="block truncate text-xs text-muted-foreground">
                              {email}
                            </span>
                          )}
                          {detail && (
                            <span className="block truncate text-xs text-muted-foreground">
                              {detail}
                            </span>
                          )}
                          <span className="mt-0.5 block text-[11px] text-muted-foreground">
                            {readableDate(valueAsText(event, "created_at"))}
                          </span>
                        </span>
                      </DropdownMenuItem>
                    );
                  })
                )}
                {role === "admin" && stats.prayers > 0 && (
                  <DropdownMenuItem
                    className="rounded-xl px-2 py-2"
                    onSelect={() => setSection("prayer")}
                  >
                    <span className="text-sm font-medium text-brand">
                      {stats.prayers} pending prayer requests
                    </span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link to="/">View website</Link>
            </Button>
            <Button asChild size="sm" className="hidden gap-2 sm:inline-flex">
              <a href="/live" target="_blank" rel="noreferrer">
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-white" />
                </span>
                Live Stream
              </a>
            </Button>
            <div className="hidden items-center gap-2 border-l pl-3 md:flex">
              <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-sm font-bold uppercase text-primary">
                {session?.user.email?.slice(0, 1) || "A"}
              </span>
              <span className="hidden max-w-36 truncate text-xs font-medium text-muted-foreground xl:block">
                {session?.user.email}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sign out"
              onClick={() => void signOut()}
              disabled={busy}
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8">
          {notice && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between rounded-2xl border border-brand/20 bg-brand/5 px-4 py-3 text-sm shadow-sm"
            >
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice("")} aria-label="Dismiss">
                <X className="size-4" />
              </button>
            </div>
          )}
          {recordError && (
            <div
              role="alert"
              className="mb-5 flex items-center justify-between rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive shadow-sm"
            >
              <span>{recordError}</span>
              <button type="button" onClick={() => setRecordError("")} aria-label="Dismiss">
                <X className="size-4" />
              </button>
            </div>
          )}

          {section === "overview" && (
            <Overview
              stats={stats}
              activity={activity}
              role={role}
              onOpen={setSection}
              onRefresh={() => void refreshOverview()}
              error={recordError}
            />
          )}
          {CONTENT_TABLES[section] && (
            <ContentManager
              section={section}
              records={filteredRecords}
              search={search}
              formOpen={formOpen}
              loading={loadingRecords}
              busy={busy}
              editingId={editingId}
              draft={draft}
              published={published}
              leaders={leaders}
              onCreate={startCreate}
              onEdit={startEdit}
              onDelete={(record) => void deleteRecord(record)}
              onSubmit={(event) => void persistRecord(event)}
              onClose={closeForm}
              onSearch={setSearch}
              onDraftChange={(key, value) => setDraft((current) => ({ ...current, [key]: value }))}
              onPublishedChange={setPublished}
              onUpload={(field, event) => void uploadMedia(field, event)}
              onRefresh={() => void refreshRecords()}
              onToggleLive={(record) => void toggleLive(record)}
            />
          )}
          {section === "engagement" && (
            <EngagementManager
              posts={engagementPosts}
              comments={engagementComments}
              counts={engagementCounts}
              loading={loadingRecords}
              busy={busy}
              onReply={(parentId, postId, body) =>
                void submitEngagementReply(parentId, postId, body)
              }
              onDelete={(id) => void deleteEngagementComment(id)}
              onRefresh={() => void refreshEngagement()}
            />
          )}
          {section === "prayer" && role === "admin" && (
            <PrayerManager
              prayers={prayers}
              busy={busy}
              onChange={(id, status) => void updatePrayer(id, status)}
              onRefresh={() => void loadPrayerRecords()}
            />
          )}
          {section === "translations" && <TranslationManager />}
          {section === "giving" && role === "admin" && (
            <GivingManager
              records={verifiedDonations}
              busy={busy}
              onExport={() => void exportDonations()}
              error={recordError}
            />
          )}
          {section === "team" && role === "admin" && (
            <TeamManager
              team={team}
              email={inviteEmail}
              role={inviteRole}
              busy={busy}
              currentUserId={session?.user.id ?? ""}
              onEmail={setInviteEmail}
              onRole={setInviteRole}
              onSubmit={(event) => void handleTeamSubmit(event)}
              onRemove={(member) => void removeTeamMember(member)}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function Overview({
  stats,
  activity,
  role,
  onOpen,
  onRefresh,
}: {
  stats: {
    sermons: number;
    events: number;
    announcements: number;
    gallery: number;
    prayers: number;
  };
  activity: CmsRecord[];
  role: Role | null;
  onOpen: (section: ModuleId) => void;
  onRefresh: () => void;
  error: string;
}) {
  const tiles = [
    {
      label: "Published sermons",
      value: stats.sermons,
      icon: Mic2,
      section: "sermons" as const,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Upcoming events",
      value: stats.events,
      icon: CalendarDays,
      section: "events" as const,
      color: "bg-cyan-50 text-cyan-700",
    },
    {
      label: "Announcements",
      value: stats.announcements,
      icon: Megaphone,
      section: "announcements" as const,
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Gallery items",
      value: stats.gallery,
      icon: Images,
      section: "gallery" as const,
      color: "bg-sky-50 text-sky-700",
    },
    ...(role === "admin"
      ? [
          {
            label: "Pending prayer requests",
            value: stats.prayers,
            icon: HandHeart,
            section: "prayer" as const,
            color: "bg-amber-50 text-amber-700",
          },
        ]
      : []),
  ];
  const bars = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    const key = day.toDateString();
    const count = activity.filter(
      (entry) => new Date(valueAsText(entry, "created_at")).toDateString() === key,
    ).length;
    return { day: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(day), count };
  });
  const maxActivity = Math.max(1, ...bars.map((bar) => bar.count));

  return (
    <div className="space-y-7">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-primary p-6 text-white shadow-xl shadow-blue-950/10 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 right-1/3 size-72 rounded-full border border-white/10"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-100/80">
              Church administration
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome back
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/85">
              Here’s what’s happening across your church website today.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={onRefresh}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <Check className="mr-2 size-4" />
            Refresh overview
          </Button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              type="button"
              key={tile.label}
              onClick={() => onOpen(tile.section)}
              className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <Card className="h-full overflow-hidden rounded-2xl border-border/70 bg-card shadow-sm transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lift">
                <CardContent className="p-5">
                  <div className={`grid size-11 place-items-center rounded-xl ${tile.color}`}>
                    <Icon className="size-5" />
                  </div>
                  <p className="mt-5 text-3xl font-semibold tracking-tight tabular-nums">
                    {tile.value}
                  </p>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">{tile.label}</p>
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
        <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20 px-5 py-4">
            <div>
              <CardTitle className="text-base font-semibold">Administrative activity</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Recent content changes, last 7 days
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
              <ChevronRight className="size-4" />
            </span>
          </CardHeader>
          <CardContent className="px-5 pb-5 pt-6">
            <div className="flex h-44 items-end justify-around gap-3 border-b border-l border-border/70 px-3">
              {bars.map((bar) => (
                <div
                  key={bar.day}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-xs text-muted-foreground">{bar.count || ""}</span>
                  <div
                    className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-primary/60 to-primary shadow-sm shadow-primary/20"
                    style={{ height: `${Math.max(4, (bar.count / maxActivity) * 112)}px` }}
                  />
                  <span className="mb-2 text-xs text-muted-foreground">{bar.day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
          <CardHeader className="border-b bg-muted/20 px-5 py-4">
            <CardTitle className="text-base font-semibold">Recent changes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-5 py-5">
            {activity.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No administrative activity recorded yet.
              </p>
            ) : (
              activity.slice(0, 6).map((entry) => (
                <div
                  key={valueAsText(entry, "id")}
                  className="flex items-start gap-3 border-b border-border/70 pb-3 last:border-0 last:pb-0"
                >
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Check className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium capitalize">
                      {valueAsText(entry, "action")}{" "}
                      {valueAsText(entry, "table_name").replaceAll("_", " ")}
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      Record {valueAsText(entry, "record_id").slice(0, 8)}
                    </p>
                  </div>
                  <time className="shrink-0 text-xs text-muted-foreground">
                    {readableDate(valueAsText(entry, "created_at"))}
                  </time>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
      {role === "editor" && (
        <p className="rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground">
          Prayer requests, verified donations, and team access are restricted to administrators.
        </p>
      )}
    </div>
  );
}

function ContentManager({
  section,
  records,
  search,
  formOpen,
  loading,
  busy,
  editingId,
  draft,
  published,
  leaders,
  onCreate,
  onSearch,
  onEdit,
  onDelete,
  onSubmit,
  onClose,
  onDraftChange,
  onPublishedChange,
  onUpload,
  onRefresh,
  onToggleLive,
}: {
  section: ModuleId;
  records: CmsRecord[];
  search: string;
  formOpen: boolean;
  loading: boolean;
  busy: boolean;
  editingId: string | null;
  draft: Record<string, string>;
  published: boolean;
  leaders: CmsRecord[];
  onCreate: () => void;
  onSearch: (value: string) => void;
  onEdit: (record: CmsRecord) => void;
  onDelete: (record: CmsRecord) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  onDraftChange: (key: string, value: string) => void;
  onPublishedChange: (value: boolean) => void;
  onUpload: (field: Field, event: ChangeEvent<HTMLInputElement>) => void;
  onRefresh: () => void;
  onToggleLive: (record: CmsRecord) => void;
}) {
  const fields = MODULE_FIELDS[section] ?? [];
  const isEditing = formOpen;
  const label = SIDEBAR.find((item) => item.id === section)?.label ?? "Content";

  function displayTitle(record: CmsRecord): string {
    return valueAsText(record, "title_en") || valueAsText(record, "name") || "Untitled";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Website content
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">{label}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl" onClick={onRefresh} disabled={loading}>
            <Check className="mr-2 size-4" />
            Refresh
          </Button>
          <Button className="rounded-xl shadow-sm" onClick={onCreate}>
            <Plus className="mr-2 size-4" />
            New {label.slice(0, -1) || "item"}
          </Button>
        </div>
      </div>
      <label className="relative block md:hidden">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={`Search ${label.toLowerCase()}`}
          className="h-11 rounded-xl bg-card pl-9 shadow-sm"
        />
      </label>

      {isEditing && (
        <Card className="overflow-hidden rounded-2xl border-border/70 shadow-md shadow-navy/5">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20 px-5 py-4 sm:px-6">
            <CardTitle>
              {editingId ? `Edit ${label.slice(0, -1)}` : `Create ${label.slice(0, -1)}`}
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl"
              aria-label="Close form"
              onClick={onClose}
            >
              <X className="size-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <form className="space-y-6" onSubmit={onSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                {fields.map((field) => (
                  <FieldEditor
                    key={field.key}
                    field={field}
                    value={draft[field.key] ?? ""}
                    section={section}
                    mediaType={draft["media_type"] ?? "image"}
                    leaders={leaders}
                    busy={busy}
                    onChange={(value) => onDraftChange(field.key, value)}
                    onUpload={onUpload}
                  />
                ))}
              </div>
              <label className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 text-sm font-medium">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={published}
                  onChange={(event) => onPublishedChange(event.target.checked)}
                />
                Publish this item
              </label>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={busy}>
                  {busy ? "Saving…" : editingId ? "Save changes" : "Create item"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <p role="status" className="p-8 text-center text-sm text-muted-foreground">
              Loading {label.toLowerCase()}…
            </p>
          ) : records.length === 0 ? (
            <div className="p-10 text-center sm:p-14">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <FileText className="size-6" />
              </span>
              <p className="mt-4 font-semibold">No {label.toLowerCase()} found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create an item to add it to the church website.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[minmax(0,1.8fr)_minmax(9rem,1fr)_minmax(8rem,0.8fr)_auto] gap-4 border-b bg-muted/30 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground md:grid">
                <span>Title</span>
                <span>Details</span>
                <span>Status</span>
                <span>Actions</span>
              </div>
              <div className="divide-y">
                {records.map((record) => {
                  const image = valueAsText(record, "image_url");
                  const status = record["published"] === true;
                  const details =
                    valueAsText(record, "starts_at") ||
                    valueAsText(record, "sermon_date") ||
                    valueAsText(record, "album") ||
                    valueAsText(record, "category");
                  return (
                    <div
                      key={record.id}
                      className="grid gap-3 px-5 py-4 transition-colors hover:bg-muted/25 md:grid-cols-[minmax(0,1.8fr)_minmax(9rem,1fr)_minmax(8rem,0.8fr)_auto] md:items-center md:gap-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {image ? (
                          <img
                            src={resolveChurchImageUrl(image) ?? ""}
                            alt=""
                            className="size-12 shrink-0 rounded-xl bg-muted object-cover ring-1 ring-border/60"
                          />
                        ) : (
                          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-secondary text-brand">
                            <FileText className="size-5" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 truncate text-sm font-semibold">
                            {displayTitle(record)}
                            {section === "live_sessions" && record["is_live"] === true && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                <span className="size-1.5 animate-ping rounded-full bg-white" />
                                Live
                              </span>
                            )}
                          </p>
                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {valueAsText(record, "speaker") ||
                              valueAsText(record, "location") ||
                              valueAsText(record, "slug_en") ||
                              valueAsText(record, "description_en")}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {details
                          ? readableDate(details)
                          : `Updated ${readableDate(valueAsText(record, "updated_at"))}`}
                      </span>
                      <span
                        className={`w-fit rounded-full px-2.5 py-1 text-xs font-medium ${status ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}
                      >
                        {status ? "Published" : "Draft"}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${displayTitle(record)}`}
                          onClick={() => onEdit(record)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${displayTitle(record)}`}
                          onClick={() => onDelete(record)}
                          disabled={busy}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FieldEditor({
  field,
  value,
  section,
  mediaType,
  leaders,
  busy,
  onChange,
  onUpload,
}: {
  field: Field;
  value: string;
  section: ModuleId;
  mediaType: string;
  leaders: CmsRecord[];
  busy: boolean;
  onChange: (value: string) => void;
  onUpload: (field: Field, event: ChangeEvent<HTMLInputElement>) => void;
}) {
  const id = `cms-${field.key}`;
  const uploadField =
    section === "gallery" && field.key === "image_url" && mediaType === "video"
      ? { ...field, kind: "video" as const }
      : field;
  const fieldKind = uploadField.kind;
  if (
    section === "community_posts" &&
    (field.key === "title_en" || field.key === "title_om" || field.key === "title_am")
  ) {
    const langKey = field.key.slice("title_".length) as "en" | "om" | "am";
    return (
      <div className="space-y-2 text-sm font-medium md:col-span-2">
        <label htmlFor={id}>{field.label}</label>
        <Input
          id={id}
          required={field.required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Pick a category below or type your own title"
        />
        <p className="text-xs font-normal text-muted-foreground">Quick pick a category:</p>
        <div className="flex flex-wrap gap-2">
          {COMMUNITY_CATEGORIES.map((category) => (
            <button
              key={category.en}
              type="button"
              title={category.hint}
              onClick={() => onChange(category[langKey])}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                value === category[langKey]
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/70 hover:bg-secondary"
              }`}
            >
              {category[langKey]}
            </button>
          ))}
        </div>
        <p className="text-xs font-normal text-muted-foreground">
          {COMMUNITY_CATEGORIES.find((category) => category[langKey] === value)?.hint ?? ""}
        </p>
      </div>
    );
  }
  if (section === "gallery" && field.key === "image_url") {
    // Multi-image upload: up to 5 images stored as comma-separated URLs
    const urls = value
      ? value
          .split(",")
          .map((u) => u.trim())
          .filter(Boolean)
      : [];
    const slots = Array.from({ length: 5 }, (_, i) => urls[i] ?? "");

    return (
      <div className="space-y-3 text-sm font-medium md:col-span-2">
        <p>
          {field.label}{" "}
          <span className="text-xs font-normal text-muted-foreground">(up to 5 images)</span>
        </p>
        <div className="grid grid-cols-5 gap-2">
          {slots.map((url, i) => (
            <div key={i} className="relative">
              {/* Preview */}
              <div className="relative mb-1.5 aspect-square overflow-hidden rounded-xl border bg-muted">
                {url ? (
                  <>
                    <img
                      src={resolveChurchImageUrl(url) ?? url}
                      alt=""
                      className="size-full object-cover"
                    />
                    <button
                      type="button"
                      title="Remove"
                      onClick={() => {
                        const next = slots.map((s, j) => (j === i ? "" : s)).filter(Boolean);
                        onChange(next.join(","));
                      }}
                      className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-black/60 text-white hover:bg-destructive"
                    >
                      <X className="size-3" />
                    </button>
                  </>
                ) : (
                  <div className="grid size-full place-items-center text-muted-foreground">
                    <Images className="size-5" />
                  </div>
                )}
              </div>
              {/* Upload button for this slot */}
              <label
                className={`flex h-7 cursor-pointer items-center justify-center gap-1 rounded-lg border text-[11px] font-medium transition-colors hover:bg-secondary ${busy ? "pointer-events-none opacity-50" : ""}`}
                title={`Upload image ${i + 1}`}
              >
                <Upload className="size-3" />
                {url ? "Replace" : "Upload"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  disabled={busy}
                  onChange={(event) => {
                    // Pass a slot field with kind:"image" so uploadMedia handles it correctly
                    const slotField: Field = {
                      key: `image_url_slot_${i}`,
                      label: `Image ${i + 1}`,
                      kind: "image",
                    };
                    onUpload(slotField, event);
                  }}
                />
              </label>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {urls.filter(Boolean).length}/5 images added
        </p>
      </div>
    );
  }
  if (field.key === "leader_id") {
    return (
      <label htmlFor={id} className="space-y-2 text-sm font-medium">
        {field.label}
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">No assigned leader</option>
          {leaders.map((leader) => (
            <option key={leader.id} value={leader.id}>
              {valueAsText(leader, "title_en") || "Unnamed leader"}
            </option>
          ))}
        </select>
      </label>
    );
  }
  if (field.key === "media_type") {
    return (
      <label htmlFor={id} className="space-y-2 text-sm font-medium">
        {field.label}
        <select
          id={id}
          value={value || "image"}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="image">Photo</option>
          <option value="video">Video</option>
        </select>
      </label>
    );
  }
  const common = {
    id,
    required: field.required,
    value,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
  };
  return (
    <label
      htmlFor={id}
      className={`space-y-2 text-sm font-medium ${field.kind === "textarea" ? "md:col-span-2" : ""}`}
    >
      {field.label}
      {fieldKind === "textarea" ? (
        <Textarea {...common} rows={4} />
      ) : (
        <div className="flex gap-2">
          <Input
            {...common}
            type={
              fieldKind === "image" || fieldKind === "video" || fieldKind === "audio"
                ? "url"
                : (fieldKind ?? "text")
            }
          />
          {["image", "video", "audio"].includes(fieldKind ?? "") && (
            <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-md border px-3 text-xs font-medium hover:bg-secondary">
              <Upload className="size-4" />
              <span className="sr-only">Upload {field.label}</span>
              <input
                type="file"
                accept={
                  fieldKind === "audio"
                    ? "audio/mpeg,audio/mp4,audio/wav"
                    : fieldKind === "video"
                      ? "video/mp4"
                      : "image/jpeg,image/png,image/webp,image/gif"
                }
                className="sr-only"
                disabled={busy}
                onChange={(event) => onUpload(uploadField, event)}
              />
            </label>
          )}
        </div>
      )}
    </label>
  );
}

function EngagementManager({
  posts,
  comments,
  counts,
  loading,
  busy,
  onReply,
  onDelete,
  onRefresh,
}: {
  posts: CmsRecord[];
  comments: CmsRecord[];
  counts: Record<string, Record<string, number>>;
  loading: boolean;
  busy: boolean;
  onReply: (parentCommentId: string, postId: string, body: string) => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
}) {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const postComments = (postId: string) =>
    comments.filter((row) => valueAsText(row, "post_id") === postId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Member engagement
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
            Post engagement
          </h1>
        </div>
        <Button variant="outline" className="rounded-xl" onClick={onRefresh} disabled={loading}>
          <Check className="mr-2 size-4" />
          Refresh
        </Button>
      </div>

      {loading ? (
        <p
          role="status"
          className="rounded-2xl border bg-card px-6 py-10 text-center text-sm text-muted-foreground"
        >
          Loading engagement…
        </p>
      ) : posts.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-card px-6 py-10 text-center text-sm text-muted-foreground">
          No community posts yet. Create posts first, then member reactions and comments appear
          here.
        </p>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => {
            const postId = post.id;
            const postCounts = counts[postId] ?? {};
            const rows = postComments(postId);
            const topLevel = rows.filter((row) => !valueAsText(row, "parent_comment_id"));
            return (
              <Card key={postId} className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
                <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/20 px-5 py-4">
                  <div className="min-w-0">
                    <CardTitle className="truncate text-base">
                      {valueAsText(post, "title_en") || "Untitled post"}
                    </CardTitle>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {rows.length} comments ·{" "}
                      {Object.values(postCounts).reduce((sum, n) => sum + n, 0)} reactions
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      post["published"] === true
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {post["published"] === true ? "Published" : "Draft"}
                  </span>
                </CardHeader>
                <CardContent className="space-y-4 px-5 py-5">
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(postCounts).map(([emoji, count]) => (
                      <span
                        key={emoji}
                        className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
                      >
                        <span aria-hidden="true">{emoji}</span> {count}
                      </span>
                    ))}
                  </div>

                  {topLevel.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No comments yet.</p>
                  ) : (
                    topLevel.map((comment) => {
                      const commentId = comment.id;
                      const replies = rows.filter(
                        (row) => valueAsText(row, "parent_comment_id") === commentId,
                      );
                      return (
                        <div
                          key={commentId}
                          className="space-y-3 border-t pt-4 first:border-0 first:pt-0"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold">
                                {valueAsText(comment, "author") || "Member"}{" "}
                                <span className="ml-2 text-xs font-normal text-muted-foreground">
                                  {valueAsText(comment, "user_email") ||
                                    valueAsText(comment, "user_id").slice(0, 8)}
                                </span>
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {readableDate(valueAsText(comment, "created_at"))}
                              </p>
                              <p className="mt-2 whitespace-pre-line text-sm">
                                {valueAsText(comment, "body")}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Delete comment"
                              onClick={() => onDelete(commentId)}
                              disabled={busy}
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </Button>
                          </div>

                          {replies.map((reply) => (
                            <div
                              key={reply.id}
                              className="ml-4 rounded-xl border border-brand/30 bg-brand/5 px-4 py-3"
                            >
                              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                                Reply · {valueAsText(reply, "author")}
                              </p>
                              <p className="mt-1 whitespace-pre-line text-sm">
                                {valueAsText(reply, "body")}
                              </p>
                            </div>
                          ))}

                          <div className="ml-4 space-y-2">
                            <Textarea
                              rows={2}
                              value={replyDrafts[commentId] ?? ""}
                              onChange={(event) =>
                                setReplyDrafts((current) => ({
                                  ...current,
                                  [commentId]: event.target.value,
                                }))
                              }
                              placeholder="Write a reply shown on the post…"
                            />
                            <div className="flex justify-end">
                              <Button
                                size="sm"
                                disabled={busy || !(replyDrafts[commentId] ?? "").trim()}
                                onClick={() => {
                                  const body = (replyDrafts[commentId] ?? "").trim();
                                  if (!body) return;
                                  onReply(commentId, postId, body);
                                  setReplyDrafts((current) => ({
                                    ...current,
                                    [commentId]: "",
                                  }));
                                }}
                              >
                                Post reply
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PrayerManager({
  prayers,
  busy,
  onChange,
  onRefresh,
}: {
  prayers: CmsRecord[];
  busy: boolean;
  onChange: (id: string, status: string) => void;
  onRefresh: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Private inbox · administrators only
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
            Prayer requests
          </h1>
        </div>
        <Button variant="outline" className="rounded-xl" onClick={onRefresh} disabled={busy}>
          Refresh requests
        </Button>
      </div>
      <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
        <CardContent className="divide-y p-0">
          {prayers.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <HandHeart className="size-6" />
              </span>
              <p className="mt-4">No prayer requests found.</p>
            </div>
          ) : (
            prayers.map((prayer) => (
              <article
                key={prayer.id}
                className="space-y-3 p-5 transition-colors hover:bg-muted/20 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{valueAsText(prayer, "name") || "Anonymous"}</h2>{" "}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {readableDate(valueAsText(prayer, "created_at"))} ·{" "}
                      {valueAsText(prayer, "lang").toUpperCase()}
                      {prayer["is_confidential"] === true ? " · Confidential" : ""}
                    </p>
                  </div>
                  <select
                    aria-label="Prayer request status"
                    value={valueAsText(prayer, "status") || "pending"}
                    disabled={busy}
                    onChange={(event) => onChange(prayer.id, event.target.value)}
                    className="h-10 rounded-xl border border-input bg-background px-3 text-sm shadow-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In progress</option>
                    <option value="handled">Handled</option>
                  </select>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-6">
                  {valueAsText(prayer, "message")}
                </p>
                {(valueAsText(prayer, "email") || valueAsText(prayer, "phone")) && (
                  <p className="text-xs text-muted-foreground">
                    {[valueAsText(prayer, "email"), valueAsText(prayer, "phone")]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </article>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function GivingManager({
  records,
  busy,
  onExport,
}: {
  records: CmsRecord[];
  busy: boolean;
  onExport: () => void;
  error: string;
}) {
  const total = records.reduce((sum, record) => sum + Number(record["amount"] ?? 0), 0);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Verified payment records only
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
            Giving & reports
          </h1>
        </div>
        <Button className="rounded-xl shadow-sm" onClick={onExport} disabled={busy}>
          <ArrowDownToLine className="mr-2 size-4" />
          Export verified CSV
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-2xl border-border/70 shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm font-medium text-muted-foreground">Verified donations</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{records.length}</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/70 shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm font-medium text-muted-foreground">Verified total</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {new Intl.NumberFormat(undefined, {
                style: "currency",
                currency: records[0] ? valueAsText(records[0], "currency") || "ETB" : "ETB",
              }).format(total)}
            </p>
          </CardContent>
        </Card>
      </div>
      <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Verified</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                    No verified donations have been recorded.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id} className="transition-colors hover:bg-muted/20">
                    <td className="px-4 py-3">
                      {readableDate(valueAsText(record, "verified_at"))}
                    </td>
                    <td className="px-4 py-3">{valueAsText(record, "provider")}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {valueAsText(record, "provider_reference")}
                    </td>
                    <td className="px-4 py-3">
                      {valueAsText(record, "donor_name") || "Anonymous"}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {new Intl.NumberFormat(undefined, {
                        style: "currency",
                        currency: valueAsText(record, "currency") || "ETB",
                      }).format(Number(record["amount"] ?? 0))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <p className="rounded-2xl border border-border/70 bg-card p-4 text-sm text-muted-foreground shadow-sm">
        Donation records are read-only here and appear only after verification by a configured
        payment provider. This dashboard does not mark unverified payments as received.
      </p>
    </div>
  );
}

function TeamManager({
  team,
  email,
  role,
  busy,
  currentUserId,
  onEmail,
  onRole,
  onSubmit,
  onRemove,
}: {
  team: TeamMember[];
  email: string;
  role: Role;
  busy: boolean;
  currentUserId: string;
  onEmail: (value: string) => void;
  onRole: (value: Role) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRemove: (member: TeamMember) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Administrator-only settings
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Team & access</h1>
      </div>
      <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
        <CardHeader className="border-b bg-muted/20 px-5 py-4 sm:px-6">
          <CardTitle className="text-base font-semibold">Invite or assign a role</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
            <Input
              type="email"
              required
              maxLength={254}
              placeholder="team.member@example.com"
              value={email}
              onChange={(event) => onEmail(event.target.value)}
            />
            <select
              value={role}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "admin" || value === "editor") onRole(value);
              }}
              className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="editor">Editor</option>
              <option value="admin">Administrator</option>
            </select>
            <Button type="submit" disabled={busy}>
              <Plus className="mr-2 size-4" />
              Assign access
            </Button>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">
            Existing users are assigned directly; new users receive a Supabase invitation. Editors
            can manage published site content but cannot access prayer requests, donation records,
            or roles.
          </p>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
        <CardContent className="divide-y p-0">
          {team.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No team roles loaded.</p>
          ) : (
            team.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="font-medium">{member.email || member.userId}</p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-brand">{member.role}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy || member.userId === currentUserId}
                  onClick={() => onRemove(member)}
                >
                  <Trash2 className="mr-2 size-4" />
                  Remove role
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
