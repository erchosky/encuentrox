import type { LucideIcon } from "lucide-react";
import Link from "next/link";

export function QuickLinksGroup({
  icon: Icon,
  title,
  links,
}: {
  icon: LucideIcon;
  title: string;
  links: Array<{
    label: string;
    subtitle: string;
    href: string;
  }>;
}) {
  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-bold">{title}</h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={`${link.label}-${link.subtitle}`}
            href={link.href}
            className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm transition hover:border-white/20 hover:bg-white/[0.06]"
          >
            <span className="font-semibold">{link.label}</span>
            <span className="ml-2 text-white/50">{link.subtitle}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function QuickAction({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold hover:bg-white/[0.07]"
    >
      <Icon className="h-4 w-4 text-primary" />
      {label}
    </Link>
  );
}
