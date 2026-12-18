import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n";
import type { TKey } from "@/i18n/en";
import { LANGS, type Lang } from "@/lib/prefs";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

type ContentRow = {
  key: string;
  section: string;
  label: string;
  kind: string;
  translatable: boolean;
  sort_order: number;
  value_en: string;
  value_om: string;
  value_am: string;
};

const COLLECTIONS = [
  "ministries",
  "leaders",
  "sermons",
  "events",
  "gallery_images",
  "announcements",
  "community_posts",
  "weekly_programs",
] as const;

type CollectionTable = (typeof COLLECTIONS)[number];
const TRANSLATION_VIEWS = ["site_content", ...COLLECTIONS] as const;
type TranslationView = (typeof TRANSLATION_VIEWS)[number];

type DynamicRow = {
  table: CollectionTable;
  id: string;
  title_en: string;
  title_om: string;
  title_am: string;
  description_en: string;
  description_om: string;
  description_am: string;
  role_en: string;
  role_om: string;
  role_am: string;
  published: boolean;
  sort_order: number;
};

type RawDynamicRow = Omit<DynamicRow, "table" | "role_en" | "role_om" | "role_am"> & {
  role_en?: string | null;
  role_om?: string | null;
  role_am?: string | null;
};

type AccessState = "checking" | "signed-out" | "denied" | "loading" | "admin" | "error";
type Notice = { kind: "success" | "error"; key: TKey };

const VIEW_LABELS: Record<TranslationView, TKey> = {
  site_content: "admin.tabText",
  ministries: "nav.ministries",
  leaders: "admin.leaders",
  sermons: "nav.sermons",
  events: "nav.events",
  gallery_images: "nav.gallery",
  announcements: "admin.announcements",
  community_posts: "nav.communityPosts",
  weekly_programs: "nav.weeklyProgram",
};

const SECTION_LABELS: Record<string, TKey> = {
  general: "admin.section.general",
  home: "admin.section.home",
  about: "admin.section.about",
  vision: "admin.section.vision",
  faith: "admin.section.faith",
  contact: "admin.section.contact",
  live: "admin.section.live",
  giving: "admin.section.giving",
  social: "admin.section.social",
};

const FIELD_LABELS: Record<string, TKey> = {
  church_name: "admin.content.church_name",
  church_tagline: "admin.content.church_tagline",
  hero_title: "admin.content.hero_title",
  hero_subtitle: "admin.content.hero_subtitle",
  welcome_body: "admin.content.welcome_body",
  about_intro: "admin.content.about_intro",
  about_history: "admin.content.about_history",
  vision_text: "admin.content.vision_text",
  mission_text: "admin.content.mission_text",
  values_text: "admin.content.values_text",
  faith_intro: "admin.content.faith_intro",
  faith_body: "admin.content.faith_body",
  address: "admin.content.address",
  service_times: "admin.content.service_times",
  live_schedule: "admin.content.live_schedule",
  google_meet_url: "admin.content.google_meet_url",
  giving_intro: "admin.content.giving_intro",
  giving_note: "admin.content.giving_note",
};

function getTranslation(row: ContentRow, lang: Lang): string {
  if (lang === "en") return row.value_en;
  if (lang === "ao") return row.value_om;
  return row.value_am;
}

function getDynamicField(
  row: DynamicRow,
  field: "title" | "description" | "role",
  lang: Lang,
): string {
  if (field === "title") {
    if (lang === "en") return row.title_en;
    if (lang === "ao") return row.title_om;
    return row.title_am;
  }
  if (field === "description") {
    if (lang === "en") return row.description_en;
    if (lang === "ao") return row.description_om;
    return row.description_am;
  }
  if (row.table !== "leaders") return "";
  if (lang === "en") return row.role_en;
  if (lang === "ao") return row.role_om;
  return row.role_am;
}

function normalizeDynamicRows(table: CollectionTable, rows: RawDynamicRow[]): DynamicRow[] {
  return rows.map((row) => ({
    table,
    id: row.id,
    title_en: row.title_en,
    title_om: row.title_om,
    title_am: row.title_am,
    description_en: row.description_en,
    description_om: row.description_om,
    description_am: row.description_am,
    role_en: row.role_en ?? "",
    role_om: row.role_om ?? "",
    role_am: row.role_am ?? "",
    published: row.published,
    sort_order: row.sort_order,
  }));
}

function getFieldLabel(key: string, t: (key: TKey) => string): string {
  const labelKey = FIELD_LABELS[key];
  return labelKey ? t(labelKey) : key;
}

export function TranslationManager() {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();
  const [access, setAccess] = useState<AccessState>("checking");
  const [rows, setRows] = useState<ContentRow[]>([]);
  const [dynamicRows, setDynamicRows] = useState<DynamicRow[]>([]);
  const [view, setView] = useState<TranslationView>("site_content");
  const [targetLang, setTargetLang] = useState<Lang>(lang);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const checkAdministrator = useCallback(async () => {
    setAccess("checking");
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const user = sessionData.session?.user;
      if (!user) {
        setRows([]);
        setDynamicRows([]);
        setAccess("signed-out");
        return;
      }

      const { data: role, error: roleError } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("user_id", user.id)
        .in("role", ["admin", "editor"])
        .limit(1);
      if (roleError) throw roleError;
      if (!role?.length) {
        setRows([]);
        setDynamicRows([]);
        setAccess("denied");
        return;
      }

      setAccess("loading");
      const [
        content,
        ministries,
        leaders,
        sermons,
        events,
        gallery,
        announcements,
        communityPosts,
        weeklyPrograms,
      ] = await Promise.all([
        supabase
          .from("site_content")
          .select("key,section,label,kind,translatable,sort_order,value_en,value_om,value_am")
          .eq("translatable", true)
          .order("section")
          .order("sort_order")
          .order("key"),
        supabase
          .from("ministries")
          .select(
            "id,title_en,title_om,title_am,description_en,description_om,description_am,published,sort_order",
          )
          .order("sort_order"),
        supabase
          .from("leaders")
          .select(
            "id,title_en,title_om,title_am,description_en,description_om,description_am,role_en,role_om,role_am,published,sort_order",
          )
          .order("sort_order"),
        supabase
          .from("sermons")
          .select(
            "id,title_en,title_om,title_am,description_en,description_om,description_am,published,sort_order",
          )
          .order("sort_order"),
        supabase
          .from("events")
          .select(
            "id,title_en,title_om,title_am,description_en,description_om,description_am,published,sort_order",
          )
          .order("sort_order"),
        supabase
          .from("gallery_images")
          .select(
            "id,title_en,title_om,title_am,description_en,description_om,description_am,published,sort_order",
          )
          .order("sort_order"),
        supabase
          .from("announcements")
          .select(
            "id,title_en,title_om,title_am,description_en,description_om,description_am,published,sort_order",
          )
          .order("sort_order"),
        supabase
          .from("community_posts")
          .select(
            "id,title_en,title_om,title_am,description_en,description_om,description_am,published,sort_order",
          )
          .order("sort_order"),
        supabase
          .from("weekly_programs")
          .select(
            "id,title_en,title_om,title_am,description_en,description_om,description_am,published,sort_order",
          )
          .order("sort_order"),
      ]);
      const failed = [
        content,
        ministries,
        leaders,
        sermons,
        events,
        gallery,
        announcements,
        communityPosts,
        weeklyPrograms,
      ].find((result) => result.error);
      if (failed?.error) throw failed.error;
      setRows(content.data ?? []);
      setDynamicRows([
        ...normalizeDynamicRows("ministries", ministries.data ?? []),
        ...normalizeDynamicRows("leaders", leaders.data ?? []),
        ...normalizeDynamicRows("sermons", sermons.data ?? []),
        ...normalizeDynamicRows("events", events.data ?? []),
        ...normalizeDynamicRows("gallery_images", gallery.data ?? []),
        ...normalizeDynamicRows("announcements", announcements.data ?? []),
        ...normalizeDynamicRows("community_posts", communityPosts.data ?? []),
        ...normalizeDynamicRows("weekly_programs", weeklyPrograms.data ?? []),
      ]);
      setAccess("admin");
    } catch (error) {
      console.error("Could not verify translation administrator access", error);
      setAccess("error");
    }
  }, []);

  useEffect(() => {
    void checkAdministrator();
  }, [checkAdministrator]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSigningIn(true);
    setNotice(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      setPassword("");
      await checkAdministrator();
    } catch (error) {
      console.error("Translation administrator sign-in failed", error);
      setNotice({ kind: "error", key: "auth.errSignIn" });
    } finally {
      setSigningIn(false);
    }
  }

  async function signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setRows([]);
      setDynamicRows([]);
      setDrafts({});
      setAccess("signed-out");
    } catch (error) {
      console.error("Translation administrator sign-out failed", error);
      setNotice({ kind: "error", key: "admin.accessError" });
    }
  }

  async function publishTranslation(row: ContentRow) {
    const draftId = `${row.key}:${targetLang}`;
    const nextValue = drafts[draftId] ?? getTranslation(row, targetLang);
    if (!nextValue.trim()) {
      setNotice({ kind: "error", key: "admin.translationEmptyError" });
      return;
    }

    const update =
      targetLang === "en"
        ? { value_en: nextValue }
        : targetLang === "ao"
          ? { value_om: nextValue }
          : { value_am: nextValue };

    setSavingKey(draftId);
    setNotice(null);
    try {
      const { error } = await supabase.from("site_content").update(update).eq("key", row.key);
      if (error) throw error;
    } catch (error) {
      console.error("Could not publish translation", { key: row.key, lang: targetLang, error });
      setNotice({ kind: "error", key: "admin.errSave" });
      return;
    } finally {
      setSavingKey(null);
    }

    setRows((current) =>
      current.map((item) => (item.key === row.key ? { ...item, ...update } : item)),
    );
    setDrafts((current) => {
      const next = { ...current };
      delete next[draftId];
      return next;
    });
    setNotice({ kind: "success", key: "admin.translationPublishedNotice" });
    void queryClient.invalidateQueries({ queryKey: ["public-data"] });
  }

  async function publishDynamicTranslation(row: DynamicRow) {
    const baseId = `${row.table}:${row.id}:${targetLang}`;
    const titleId = `${baseId}:title`;
    const descriptionId = `${baseId}:description`;
    const roleId = `${baseId}:role`;
    const title = drafts[titleId] ?? getDynamicField(row, "title", targetLang);
    const description = drafts[descriptionId] ?? getDynamicField(row, "description", targetLang);
    const role = drafts[roleId] ?? getDynamicField(row, "role", targetLang);
    if (!title.trim()) {
      setNotice({ kind: "error", key: "admin.translationEmptyError" });
      return;
    }

    const translation =
      targetLang === "en"
        ? { title_en: title, description_en: description }
        : targetLang === "ao"
          ? { title_om: title, description_om: description }
          : { title_am: title, description_am: description };
    const roleTranslation =
      targetLang === "en"
        ? { role_en: role }
        : targetLang === "ao"
          ? { role_om: role }
          : { role_am: role };

    setSavingKey(baseId);
    setNotice(null);
    try {
      switch (row.table) {
        case "ministries": {
          const { error } = await supabase
            .from("ministries")
            .update({ ...translation, published: true })
            .eq("id", row.id);
          if (error) throw error;
          break;
        }
        case "leaders": {
          const { error } = await supabase
            .from("leaders")
            .update({ ...translation, ...roleTranslation, published: true })
            .eq("id", row.id);
          if (error) throw error;
          break;
        }
        case "sermons": {
          const { error } = await supabase
            .from("sermons")
            .update({ ...translation, published: true })
            .eq("id", row.id);
          if (error) throw error;
          break;
        }
        case "events": {
          const { error } = await supabase
            .from("events")
            .update({ ...translation, published: true })
            .eq("id", row.id);
          if (error) throw error;
          break;
        }
        case "gallery_images": {
          const { error } = await supabase
            .from("gallery_images")
            .update({ ...translation, published: true })
            .eq("id", row.id);
          if (error) throw error;
          break;
        }
        case "announcements": {
          const { error } = await supabase
            .from("announcements")
            .update({ ...translation, published: true })
            .eq("id", row.id);
          if (error) throw error;
          break;
        }
        case "community_posts": {
          const { error } = await supabase
            .from("community_posts")
            .update({ ...translation, published: true })
            .eq("id", row.id);
          if (error) throw error;
          break;
        }
        case "weekly_programs": {
          const { error } = await supabase
            .from("weekly_programs")
            .update({ ...translation, published: true })
            .eq("id", row.id);
          if (error) throw error;
          break;
        }
      }
    } catch (error) {
      console.error("Could not publish database content translation", {
        id: row.id,
        table: row.table,
        lang: targetLang,
        error,
      });
      setNotice({ kind: "error", key: "admin.errSave" });
      return;
    } finally {
      setSavingKey(null);
    }

    const updatedFields =
      row.table === "leaders"
        ? { ...translation, ...roleTranslation, published: true }
        : { ...translation, published: true };
    setDynamicRows((current) =>
      current.map((item) =>
        item.id === row.id && item.table === row.table ? { ...item, ...updatedFields } : item,
      ),
    );
    setDrafts((current) => {
      const next = { ...current };
      delete next[titleId];
      delete next[descriptionId];
      delete next[roleId];
      return next;
    });
    setNotice({ kind: "success", key: "admin.translationPublishedNotice" });
    void queryClient.invalidateQueries({ queryKey: ["public-data"] });
  }

  const query = search.trim().toLowerCase();
  const filteredRows = rows.filter((row) => {
    if (!query) return true;
    const sectionKey = SECTION_LABELS[row.section] ?? "admin.section.general";
    return [getFieldLabel(row.key, t), t(sectionKey), row.key, getTranslation(row, targetLang)]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
  const filteredDynamicRows = dynamicRows.filter((row) => {
    if (row.table !== view || !query) return row.table === view;
    return [
      row.id,
      getDynamicField(row, "title", targetLang),
      getDynamicField(row, "description", targetLang),
      getDynamicField(row, "role", targetLang),
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  return (
    <>
      <section className="py-2">
        {notice && (
          <p
            role={notice.kind === "error" ? "alert" : "status"}
            className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
              notice.kind === "error"
                ? "border-destructive/40 bg-destructive/5 text-destructive"
                : "border-brand/30 bg-brand/5 text-foreground"
            }`}
          >
            {t(notice.key)}
          </p>
        )}

        {access === "signed-out" && (
          <Card className="mx-auto max-w-lg">
            <CardHeader>
              <CardTitle>{t("auth.title")}</CardTitle>
              <CardDescription>{t("auth.subtitle")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-5" onSubmit={(event) => void signIn(event)}>
                <div className="space-y-2">
                  <label htmlFor="admin-email" className="text-sm font-medium">
                    {t("auth.email")}
                  </label>
                  <Input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="admin-password" className="text-sm font-medium">
                    {t("auth.password")}
                  </label>
                  <Input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
                <Button className="w-full" type="submit" disabled={signingIn}>
                  {signingIn ? t("auth.signingIn") : t("auth.signIn")}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {(access === "checking" || access === "loading") && (
          <p role="status" className="py-8 text-center text-muted-foreground">
            {access === "checking" ? t("admin.authChecking") : t("admin.translationLoading")}
          </p>
        )}

        {(access === "denied" || access === "error") && (
          <Card className="mx-auto max-w-lg">
            <CardHeader>
              <CardTitle>
                {access === "denied" ? t("admin.noAccess") : t("common.errorTitle")}
              </CardTitle>
              <CardDescription>
                {access === "denied" ? t("admin.noAccessText") : t("admin.accessError")}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {access === "error" && (
                <Button variant="outline" onClick={() => void checkAdministrator()}>
                  {t("common.tryAgain")}
                </Button>
              )}
              <Button variant="outline" onClick={() => void signOut()}>
                {t("admin.signOut")}
              </Button>
            </CardContent>
          </Card>
        )}

        {access === "admin" && (
          <div className="space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="grid w-full gap-4 sm:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)_minmax(16rem,2fr)]">
                <div className="space-y-2">
                  <label htmlFor="translation-content-type" className="text-sm font-medium">
                    {t("admin.contentType")}
                  </label>
                  <select
                    id="translation-content-type"
                    value={view}
                    onChange={(event) => {
                      const selected = TRANSLATION_VIEWS.find(
                        (item) => item === event.target.value,
                      );
                      if (selected) setView(selected);
                    }}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {TRANSLATION_VIEWS.map((item) => (
                      <option key={item} value={item}>
                        {t(VIEW_LABELS[item])}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="translation-language" className="text-sm font-medium">
                    {t("admin.translationLanguage")}
                  </label>
                  <select
                    id="translation-language"
                    value={targetLang}
                    onChange={(event) => {
                      const selected = LANGS.find((item) => item === event.target.value);
                      if (selected) setTargetLang(selected);
                    }}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {LANGS.map((item) => (
                      <option key={item} value={item}>
                        {t(`lang.${item}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="translation-search" className="text-sm font-medium">
                    {t("admin.translationSearch")}
                  </label>
                  <Input
                    id="translation-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t("admin.translationSearchPlaceholder")}
                  />
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button asChild variant="outline">
                  <Link to="/">{t("admin.viewSite")}</Link>
                </Button>
                <Button variant="outline" onClick={() => void signOut()}>
                  {t("admin.signOut")}
                </Button>
              </div>
            </div>

            {(view === "site_content" ? filteredRows.length : filteredDynamicRows.length) === 0 ? (
              <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
                {t(query ? "admin.translationNoResults" : "admin.noItems")}
              </p>
            ) : view !== "site_content" ? (
              <div className="grid gap-5">
                {filteredDynamicRows.map((row) => {
                  const baseId = `${row.table}:${row.id}:${targetLang}`;
                  const titleId = `${baseId}:title`;
                  const descriptionId = `${baseId}:description`;
                  const roleId = `${baseId}:role`;
                  const savedTitle = getDynamicField(row, "title", targetLang);
                  const savedDescription = getDynamicField(row, "description", targetLang);
                  const savedRole = getDynamicField(row, "role", targetLang);
                  const title = drafts[titleId] ?? savedTitle;
                  const description = drafts[descriptionId] ?? savedDescription;
                  const role = drafts[roleId] ?? savedRole;
                  const changed =
                    (drafts[titleId] !== undefined && drafts[titleId] !== savedTitle) ||
                    (drafts[descriptionId] !== undefined &&
                      drafts[descriptionId] !== savedDescription) ||
                    (row.table === "leaders" &&
                      drafts[roleId] !== undefined &&
                      drafts[roleId] !== savedRole);
                  const statusKey = changed
                    ? "admin.translationUnsaved"
                    : savedTitle.trim()
                      ? row.published
                        ? "admin.translationPublished"
                        : "admin.hidden"
                      : "admin.translationMissing";
                  const isSaving = savingKey === baseId;
                  const localizedTitle = savedTitle.trim()
                    ? savedTitle
                    : `${t(VIEW_LABELS[row.table])} · ${row.id.slice(0, 8)}`;

                  return (
                    <Card key={`${row.table}:${row.id}`}>
                      <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                              {t(VIEW_LABELS[row.table])}
                            </p>
                            <CardTitle className="mt-1 text-base">{localizedTitle}</CardTitle>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              statusKey === "admin.translationPublished"
                                ? "bg-brand/10 text-brand"
                                : statusKey === "admin.translationUnsaved"
                                  ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                                  : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {t(statusKey)}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-2">
                            <label htmlFor={`${titleId}-field`} className="text-sm font-medium">
                              {t("admin.fieldTitle")}
                            </label>
                            <Textarea
                              id={`${titleId}-field`}
                              dir="auto"
                              lang={targetLang}
                              rows={2}
                              placeholder={t("common.translationUnavailable")}
                              value={title}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [titleId]: event.target.value,
                                }))
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <label
                              htmlFor={`${descriptionId}-field`}
                              className="text-sm font-medium"
                            >
                              {t("admin.fieldDescription")}
                            </label>
                            <Textarea
                              id={`${descriptionId}-field`}
                              dir="auto"
                              lang={targetLang}
                              rows={4}
                              placeholder={t("common.translationUnavailable")}
                              value={description}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [descriptionId]: event.target.value,
                                }))
                              }
                            />
                          </div>
                        </div>
                        {row.table === "leaders" && (
                          <div className="space-y-2">
                            <label htmlFor={`${roleId}-field`} className="text-sm font-medium">
                              {t("admin.fieldRole")}
                            </label>
                            <Textarea
                              id={`${roleId}-field`}
                              dir="auto"
                              lang={targetLang}
                              rows={2}
                              placeholder={t("common.translationUnavailable")}
                              value={role}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [roleId]: event.target.value,
                                }))
                              }
                            />
                          </div>
                        )}
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            disabled={!changed || isSaving}
                            onClick={() => void publishDynamicTranslation(row)}
                          >
                            {isSaving
                              ? t("admin.publishingTranslation")
                              : t("admin.publishTranslation")}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="grid gap-5">
                {filteredRows.map((row) => {
                  const draftId = `${row.key}:${targetLang}`;
                  const savedValue = getTranslation(row, targetLang);
                  const draftValue = drafts[draftId];
                  const value = draftValue ?? savedValue;
                  const changed = draftValue !== undefined && draftValue !== savedValue;
                  const statusKey = changed
                    ? "admin.translationUnsaved"
                    : savedValue.trim()
                      ? "admin.translationPublished"
                      : "admin.translationMissing";
                  const isSaving = savingKey === draftId;
                  const sectionKey = SECTION_LABELS[row.section] ?? "admin.section.general";

                  return (
                    <Card key={row.key}>
                      <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                              {t(sectionKey)}
                            </p>
                            <CardTitle className="mt-1 text-base">
                              {getFieldLabel(row.key, t)}
                            </CardTitle>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              statusKey === "admin.translationPublished"
                                ? "bg-brand/10 text-brand"
                                : statusKey === "admin.translationUnsaved"
                                  ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                                  : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {t(statusKey)}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Textarea
                          aria-label={getFieldLabel(row.key, t)}
                          dir="auto"
                          lang={targetLang}
                          rows={row.kind === "longtext" ? 5 : 2}
                          value={value}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [draftId]: event.target.value,
                            }))
                          }
                        />
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            disabled={!changed || isSaving}
                            onClick={() => void publishTranslation(row)}
                          >
                            {isSaving
                              ? t("admin.publishingTranslation")
                              : t("admin.publishTranslation")}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
