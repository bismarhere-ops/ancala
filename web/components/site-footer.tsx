import { BrandLockup } from "@/components/brand-mark";
import Link from "@/components/link";
import { getT } from "@/lib/i18n/server";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/trails", label: "Trails" },
      { href: "/dashboard", label: "Hiker Dashboard" },
      { href: "/program", label: "Program" },
      { href: "/community", label: "Community" },
    ],
  },
  {
    title: "Take part",
    links: [
      { href: "/community#volunteer", label: "Volunteer" },
      { href: "/community#report", label: "Report a trail" },
      { href: "/contribute", label: "Request a mountain" },
      { href: "/program#impact", label: "Impact report" },
    ],
  },
];

const LEAVE_NO_TRACE = [
  "Plan ahead and check live closures",
  "Stay on marked trails and camps",
  "Carry out all rubbish",
  "Leave what you find",
  "Minimise fire; none in dry season",
  "Respect wildlife and sacred sites",
];

export function SiteFooter() {
  const t = getT();
  return (
    <footer className="bg-deep text-[#a9bfb0]">
      <div className="container grid gap-10 py-14 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <BrandLockup className="text-white" />
          <p className="mt-4 max-w-[34ch] text-[15px]">
            {t("A corporate social responsibility program by a furniture brand rooted in the forest.")}
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <h2 className="mb-2 text-lg font-medium text-white">{t(c.title)}</h2>
            <ul className="text-[15px]">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link className="inline-block py-1.5 hover:text-white" href={l.href}>
                    {t(l.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="mb-2 text-lg font-medium text-white">{t("Leave No Trace")}</h2>
          <ul className="space-y-1.5 text-[15px]">
            {LEAVE_NO_TRACE.map((x) => (
              <li key={x}>{t(x)}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6 text-sm">
          <span>
            {t("Pages, guides and maps are saved on your phone with offline packs. No signal needed on the trail.")}
          </span>
          <span className="flex flex-wrap gap-x-6">
            <span>© 2026 Forest Guardian</span>
            <span>{t("Hike. Protect. Restore.")}</span>
            <Link href="/team" className="hover:text-white">{t("Team")}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
