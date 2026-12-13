import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { submitMessage } from "@/lib/forms.functions";
import { useI18n } from "@/i18n";
import type { TKey } from "@/i18n/en";
import { Field } from "./primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

/** Prayer request and contact form: validates in the visitor's language, then stores the message. */
export function MessageForm({ kind }: { kind: "prayer" | "contact" }) {
  const { t, lang } = useI18n();
  const send = useServerFn(submitMessage);
  const [errors, setErrors] = useState<Record<string, TKey>>({});
  const [confidential, setConfidential] = useState(false);
  const mutation = useMutation({ mutationFn: send });
  const nameRequired = kind === "contact";

  if (mutation.data?.ok) {
    return (
      <div className="mt-6 rounded-2xl bg-secondary p-6 text-center" role="status">
        <CheckCircle2 className="mx-auto size-10 text-brand" aria-hidden="true" />
        <p className="mt-3 text-lg font-semibold">{t(`${kind}.success`)}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t(`${kind}.successText`)}</p>
        <Button variant="outline" className="mt-5" onClick={() => mutation.reset()}>
          {t(`${kind}.another`)}
        </Button>
      </div>
    );
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const values = {
      name: get("name"),
      email: get("email"),
      phone: get("phone"),
      subject: get("subject"),
      message: get("message"),
    };
    const next: Record<string, TKey> = {};
    if (nameRequired && !values.name) next["name"] = "form.errRequired";
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      next["email"] = "form.errEmail";
    if (!values.message) next["message"] = "form.errRequired";
    else if (values.message.length > 4000) next["message"] = "form.errTooLong";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    mutation.mutate({ data: { kind, ...values, confidential, lang } });
  };

  const err = (k: string) => {
    const key = errors[k];
    return key ? t(key) : undefined;
  };
  const failed = mutation.isError || mutation.data?.ok === false;

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
      <Field id="name" label={t("form.name")} optional={!nameRequired} error={err("name")}>
        <Input id="name" name="name" maxLength={120} autoComplete="name" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="email" label={t("form.email")} optional error={err("email")}>
          <Input id="email" name="email" type="email" maxLength={200} autoComplete="email" />
        </Field>
        <Field id="phone" label={t("form.phone")} optional>
          <Input id="phone" name="phone" type="tel" maxLength={40} autoComplete="tel" />
        </Field>
      </div>
      {kind === "contact" && (
        <Field id="subject" label={t("form.subject")} optional>
          <Input id="subject" name="subject" maxLength={200} />
        </Field>
      )}
      <Field
        id="message"
        label={t(kind === "prayer" ? "form.request" : "form.message")}
        error={err("message")}
      >
        <Textarea id="message" name="message" rows={6} maxLength={4000} />
      </Field>
      {kind === "prayer" && (
        <label className="flex items-start gap-3 text-sm">
          <Checkbox
            checked={confidential}
            onCheckedChange={(v) => setConfidential(v === true)}
            className="mt-0.5"
          />
          {t("prayer.confidential")}
        </label>
      )}
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          {t("form.errGeneric")}
        </p>
      )}
      <Button type="submit" size="pill" disabled={mutation.isPending}>
        {mutation.isPending ? t("common.sending") : t("common.send")}
      </Button>
    </form>
  );
}
