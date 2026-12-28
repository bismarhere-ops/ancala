"use client";

import * as React from "react";
import { usePlanOptional } from "@/components/plan-provider";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { conditionItems, conditionsFor } from "@/lib/conditions";
import { useFormat, useLang, useT } from "@/lib/i18n/client";
import { PREP_SECTIONS, withUnit, type PrepItem, type PrepSection } from "@/lib/prep-checklist";
import type { Trail } from "@/lib/types";
import { cn } from "@/lib/utils";

type Ticks = Record<string, boolean>;

/** Progress is saved per trail, so two planned hikes don't share ticks. */
const storageKey = (slug: string | undefined) => `fg.prep.v2.${slug ?? "general"}`;

// One set of ticks per mountain, whatever number of lists on the page show it.
// Kept in memory too, so ticking still works when the browser blocks storage.
const NONE: Ticks = {};
const memory = new Map<string, Ticks>();
const lists = new Set<() => void>();

function read(key: string): Ticks {
  let ticks = memory.get(key);
  if (!ticks) {
    try {
      ticks = (JSON.parse(localStorage.getItem(key) ?? "null") as Ticks | null) ?? NONE;
    } catch {
      ticks = NONE;
    }
    memory.set(key, ticks);
  }
  return ticks;
}

function write(key: string, ticks: Ticks) {
  memory.set(key, ticks);
  try {
    localStorage.setItem(key, JSON.stringify(ticks));
  } catch {
    /* storage blocked */
  }
  lists.forEach((redraw) => redraw());
}

function subscribe(redraw: () => void) {
  const otherTab = (e: StorageEvent) => {
    if (e.key) memory.delete(e.key);
    else memory.clear();
    redraw();
  };
  lists.add(redraw);
  window.addEventListener("storage", otherTab);
  return () => {
    lists.delete(redraw);
    window.removeEventListener("storage", otherTab);
  };
}

function useTicks(slug: string | undefined) {
  const key = storageKey(slug);
  const ticks = React.useSyncExternalStore(subscribe, () => read(key), () => NONE);
  return {
    ticks,
    toggle: (id: string, on: boolean) => write(key, { ...read(key), [id]: on }),
    clear: () => write(key, {}),
  };
}

/** What this mountain asks for in this month, on its own: the short list near the top of its page. */
export function ThisMonth({ slug, items }: { slug: string; items: PrepItem[] }) {
  const t = useT();
  const { ticks, toggle } = useTicks(slug);
  return (
    <section>
      <h2 className="text-[28px] font-medium leading-tight">{t("This mountain, this month")}</h2>
      <Checks items={items} ticks={ticks} onToggle={toggle} className="mt-3" />
      <a href="#checklist" className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
        {t("See the full checklist")}
      </a>
    </section>
  );
}

/**
 * Preparation checklist from the Jejak Ancala trip sheets (lib/prep-checklist.ts).
 * Uses the planned trail from the dashboard, or a trail passed in directly.
 */
export function Checklists({ trail: trailProp }: { trail?: Trail | null } = {}) {
  const t = useT();
  const f = useFormat();
  const plan = usePlanOptional();
  const trail = trailProp ?? plan?.trail ?? null;
  const { ticks, toggle, clear } = useTicks(trail?.slug);
  const [mandatoryOnly, setMandatoryOnly] = React.useState(false);

  const sections = React.useMemo(() => {
    // Items for this mountain in this season (lightning, crater gas, cold...).
    const extra = trail ? conditionItems(conditionsFor(trail)) : [];
    const own: PrepSection[] = extra.length
      ? [{ id: "conditions", title: "This month", subtitle: "Added for this mountain's terrain and the current season", items: extra }]
      : [];
    // The dataset's per-mountain water figure beats a generic amount.
    const litres = trail?.profile?.safety.waterRequirementLiters;
    return [
      ...own,
      ...PREP_SECTIONS.map((s) =>
        s.id === "personal" && trail && litres
          ? {
              ...s,
              items: s.items.map((i) =>
                i.id === "bottle" ? { ...i, note: "Plan {water} of water for {name}", vars: { water: withUnit(f, litres, "{n} L"), name: trail.name } } : i
              ),
            }
          : s
      ),
    ];
  }, [trail, f]);

  const allItems = sections.flatMap((s) => s.items);
  const mandatory = allItems.filter((i) => i.urgency === "mandatory");
  const done = allItems.filter((i) => ticks[i.id]).length;
  const mandatoryDone = mandatory.filter((i) => ticks[i.id]).length;
  const pct = Math.round((done / allItems.length) * 100);

  return (
    <section className="rounded-2xl border bg-card p-5 [container-type:inline-size] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
        <h2 className="text-[28px] font-medium leading-tight">{t("Preparation checklist")}</h2>
        <button
          type="button"
          onClick={() => window.confirm(t("Clear every tick on this checklist?")) && clear()}
          className="-my-1.5 min-h-11 text-[15px] font-semibold underline underline-offset-4"
        >
          {t("Clear the ticks")}
        </button>
      </div>
      <p className="mt-2 max-w-[62ch] text-muted-foreground">
        {trail
          ? t("For {name}. Adapted from the Jejak Ancala trip sheets. Everything is mandatory unless it says optional. Ticks are saved on this device.", { name: trail.name })
          : t("Adapted from the Jejak Ancala trip sheets. Everything is mandatory unless it says optional. Ticks are saved on this device.")}
      </p>

      <Progress value={pct} aria-valuenow={pct} aria-label={t("Preparation checklist")} className="mt-5 h-1.5" />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 text-[15px]">
        <p>
          {t("{pct}% ready, {done} of {total}", { pct, done, total: allItems.length })}
          <span className="text-muted-foreground"> · {t("mandatory {done} of {total}", { done: mandatoryDone, total: mandatory.length })}</span>
        </p>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
          <Checkbox checked={mandatoryOnly} onCheckedChange={(v) => setMandatoryOnly(Boolean(v))} className={BOX} />
          {t("Show only what is mandatory")}
        </label>
      </div>

      <Tabs defaultValue={sections[0].id} className="mt-3">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-none bg-transparent p-0 text-foreground [@container(min-width:34rem)]:flex [@container(min-width:34rem)]:flex-wrap [@container(min-width:34rem)]:justify-start">
          {sections.map((s) => (
            <TabsTrigger
              key={s.id}
              value={s.id}
              className="min-h-11 justify-between gap-2.5 whitespace-normal rounded-xl border px-3.5 py-2 text-left text-[15px] leading-tight data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
            >
              {t(s.title)}
              <span className="text-sm font-normal tabular-nums opacity-80">
                {s.items.filter((i) => ticks[i.id]).length}/{s.items.length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {sections.map((s) => {
          const items = mandatoryOnly ? s.items.filter((i) => i.urgency === "mandatory") : s.items;
          return (
            <TabsContent key={s.id} value={s.id} className="mt-5">
              <p className="text-muted-foreground">{t(s.subtitle)}</p>
              {items.length > 0 ? (
                <Checks items={items} ticks={ticks} onToggle={toggle} className="mt-1 [@container(min-width:56rem)]:columns-2 [@container(min-width:56rem)]:gap-12" />
              ) : (
                <p className="mt-4">{t("Nothing here is mandatory.")}</p>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </section>
  );
}

/** Square corners, so a tick box never looks like a radio button. */
const BOX = "size-5 rounded-[5px] border-[1.5px] shadow-none";

function Checks({
  items,
  ticks,
  onToggle,
  className,
}: {
  items: PrepItem[];
  ticks: Ticks;
  onToggle: (id: string, on: boolean) => void;
  className?: string;
}) {
  const t = useT();
  const lang = useLang();
  // The same item can stand in two lists on one page, so ids carry their list.
  const list = React.useId();
  return (
    <ul className={className}>
      {items.map((item) => {
        const id = `${list}${item.id}`;
        const done = !!ticks[item.id];
        return (
          <li key={item.id} className="flex break-inside-avoid gap-3.5 border-b">
            <Checkbox id={id} checked={done} onCheckedChange={(v) => onToggle(item.id, Boolean(v))} className={cn(BOX, "mt-3.5")} />
            <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer py-3 leading-snug">
              <span className={cn(done && "text-muted-foreground line-through")}>{t(item.label)}</span>
              {item.qty && <span className="text-muted-foreground"> {/^\d+$/.test(item.qty) ? `× ${item.qty}` : `(${t(item.qty)})`}</span>}
              {lang === "en" && item.id_label && item.id_label !== item.label && (
                <span lang="id" className="mt-0.5 block text-[15px] text-muted-foreground">
                  {item.id_label}
                </span>
              )}
              {item.note && <span className="mt-0.5 block text-[15px] text-primary">{t(item.note, item.vars)}</span>}
            </label>
            {item.urgency === "optional" && <span className="py-3 text-[15px] leading-snug text-muted-foreground">{t("Optional")}</span>}
          </li>
        );
      })}
    </ul>
  );
}
