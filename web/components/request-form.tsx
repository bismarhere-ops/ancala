"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import Link from "@/components/link";
import type { KnownTrail } from "@/components/request-desk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLang, useT } from "@/lib/i18n/client";
import { sendRequest } from "@/lib/api";
import { sendError } from "@/lib/send-error";
import { bareName } from "@/lib/skyline";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    kind: z.enum(["new", "info"]),
    mountain: z.string().trim().max(80),
    trailSlug: z.string(),
    province: z.string().trim().max(80),
    notes: z.string().trim().max(2000),
    sourceUrl: z.union([z.literal(""), z.string().trim().url("Paste the whole address, starting with https://").regex(/^https?:\/\//i, "Paste the whole address, starting with https://").max(500)]),
    name: z.string().trim().max(120),
    email: z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(200)]),
    website: z.string(),
  })
  .superRefine((v, ctx) => {
    const need = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (v.kind === "new" && v.mountain.length < 2) need("mountain", "Tell us which mountain");
    if (v.kind === "info" && !v.trailSlug) need("trailSlug", "Choose the mountain");
    if (v.kind === "info" && !v.notes) need("notes", "Tell us what is missing or wrong");
  });
type FormValues = z.infer<typeof schema>;

const EMPTY: FormValues = { kind: "new", mountain: "", trailSlug: "", province: "", notes: "", sourceUrl: "", name: "", email: "", website: "" };

const KINDS = [
  { value: "new", label: "A mountain that is missing" },
  { value: "info", label: "Info on a mountain that is here" },
] as const;

/** "Semeru (Mahameru)" is found as "Gunung Semeru" and as "mahameru". */
function alreadyHere(trails: KnownTrail[], typed: string) {
  const q = bareName(typed);
  if (q.length < 3) return undefined;
  return trails.find((x) => {
    const name = x.name.toLowerCase();
    return name === q || x.slug === q.replace(/\s+/g, "-") || name.split(/[^\p{L}\p{N} ]+/u).some((part) => part.trim() === q);
  });
}

export function RequestForm({ trails, onSent }: { trails: KnownTrail[]; onSent: (code: string) => void }) {
  const t = useT();
  const lang = useLang();
  const { register, handleSubmit, reset, setValue, clearErrors, watch, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });
  const { errors, isSubmitting } = formState;
  const [sent, setSent] = React.useState<{ code: string; mountain: string } | null>(null);
  const done = React.useRef<HTMLHeadingElement>(null);

  // Until the page's scripts run, Send would be an ordinary form post: the
  // request would be lost, with the name and email in the address bar.
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => setReady(true), []);

  // Links from the trail list and the mountain pages say what this is about.
  React.useEffect(() => {
    const from = new URLSearchParams(window.location.search);
    const about = from.get("about");
    const name = from.get("name");
    if (about && trails.some((x) => x.slug === about)) {
      setValue("kind", "info");
      setValue("trailSlug", about);
    } else if (name) setValue("mountain", name.slice(0, 80));
  }, [trails, setValue]);

  React.useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const kind = watch("kind");
  React.useEffect(() => clearErrors(), [kind, clearErrors]);
  const here = kind === "new" ? alreadyHere(trails, watch("mountain")) : undefined;

  async function onSubmit(v: FormValues) {
    try {
      const about = v.kind === "new" ? { mountain: v.mountain, province: v.province || undefined } : { trailSlug: v.trailSlug };
      const result = await sendRequest({
        kind: v.kind,
        ...about,
        notes: v.notes || undefined,
        sourceUrl: v.sourceUrl || undefined,
        name: v.name || undefined,
        email: v.email || undefined,
        website: v.website || undefined,
        lang,
      });
      onSent(result.code);
      setSent(result);
      reset(EMPTY);
    } catch (err) {
      toast.error(sendError(err, t, "No signal. Your request is still in the form: send it when you are back in range."));
    }
  }

  if (sent)
    return (
      <div className="self-start rounded-2xl border bg-card p-6 md:p-8">
        <h3 ref={done} tabIndex={-1} className="text-2xl font-medium outline-none [overflow-wrap:anywhere]">
          {t("Thank you. We have your request for {mountain}.", { mountain: sent.mountain })}
        </h3>
        <p className="mt-4 text-muted-foreground">{t("Your tracking code")}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="text-3xl font-semibold tracking-wide">{sent.code}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              navigator.clipboard
                .writeText(sent.code)
                .then(() => toast.success(t("Code copied.")))
                .catch(() => toast.error(t("Couldn't copy. Please write the code down.")))
            }
          >
            <Copy /> {t("Copy")}
          </Button>
        </div>
        <p className="mt-4 max-w-[52ch] text-muted-foreground">
          {t("This device remembers the code. Write it down if you want to follow the request on another one.")}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <a href="#follow">{t("Follow it")}</a>
          </Button>
          <Button type="button" variant="outline" onClick={() => setSent(null)}>
            {t("Send another")}
          </Button>
        </div>
      </div>
    );

  const field = (name: keyof FormValues) => ({
    id: `request-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `request-${name}-error` : undefined,
    ...register(name),
  });
  const error = (name: keyof FormValues) =>
    errors[name] && (
      <p id={`request-${name}-error`} className="text-sm text-destructive">
        {t(errors[name]?.message ?? "")}
      </p>
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="self-start rounded-2xl border bg-card p-6 md:p-8">
      <fieldset disabled={!ready} className="min-w-0 space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t("What do you want to send?")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {KINDS.map((k) => (
              <label
                key={k.value}
                className={cn(
                  "flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-[15px] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                  kind === k.value ? "border-primary bg-primary/5 font-medium" : "bg-background hover:bg-secondary/40"
                )}
              >
                <input type="radio" value={k.value} {...register("kind")} className="size-4 shrink-0 accent-[hsl(var(--primary))]" />
                {t(k.label)}
              </label>
            ))}
          </div>
      </fieldset>

      {kind === "new" ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="request-mountain">{t("Mountain")}</Label>
            <Input {...field("mountain")} maxLength={80} autoComplete="off" />
            {error("mountain")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="request-province">{t("Province or nearest town (optional)")}</Label>
            <Input {...field("province")} maxLength={80} autoComplete="off" />
          </div>
          {here && (
            <p role="status" className="rounded-lg bg-sand/25 px-4 py-3 text-[15px] sm:col-span-2">
              {t("{name} is already on the site.", { name: here.name })}{" "}
              <Link href={`/trails/${here.slug}`} target="_blank" className="font-semibold text-primary underline underline-offset-4">
                {t("Open its page")}
              </Link>{" "}
              {t("or")}{" "}
              <button
                type="button"
                className="font-semibold text-primary underline underline-offset-4"
                onClick={() => {
                  setValue("kind", "info");
                  setValue("trailSlug", here.slug);
                }}
              >
                {t("send info about it")}
              </button>
              .
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor="request-trailSlug">{t("Mountain")}</Label>
          <select {...field("trailSlug")} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base">
            <option value="">{t("Choose the mountain")}</option>
            {trails.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.name}
              </option>
            ))}
          </select>
          {error("trailSlug")}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="request-notes">{t(kind === "new" ? "What do you know about it? (optional)" : "What is missing or wrong?")}</Label>
        <Textarea
          {...field("notes")}
          rows={4}
          maxLength={2000}
          placeholder={t(kind === "new" ? "Basecamp, routes, tickets, water, who manages it…" : "For example: the ticket price changed in October")}
        />
        {error("notes")}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="request-sourceUrl">{t("A link where we can check it (optional)")}</Label>
        <Input {...field("sourceUrl")} type="url" inputMode="url" placeholder="https://" maxLength={500} autoComplete="off" />
        {error("sourceUrl")}
      </div>

      <div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="request-name">{t("Your name (optional)")}</Label>
            <Input {...field("name")} maxLength={120} autoComplete="name" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="request-email">{t("Email, if we may ask you something (optional)")}</Label>
            <Input {...field("email")} type="email" maxLength={200} autoComplete="email" />
            {error("email")}
          </div>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{t("We may show the mountain and its province in the public list. Only our team sees your name, email and message.")}</p>
      </div>

      {/* For programs that fill in every field; people never reach it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
        {t(isSubmitting ? "Sending…" : "Send request")}
      </Button>
      </fieldset>
    </form>
  );
}
