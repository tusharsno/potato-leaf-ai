"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, Leaf, ScanSearch, Workflow } from "lucide-react";

const links = [
  { href: "/", label: "Analyze", icon: ScanSearch },
  { href: "/pipeline", label: "ML Pipeline", icon: Workflow },
  { href: "/performance", label: "Performance", icon: BarChart3 },
];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#07100d]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950"><Leaf size={19} /></span>
          Potato Leaf AI
          <Activity size={14} className="text-emerald-400" />
        </Link>
        <nav className="flex gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition ${path === href ? "bg-emerald-400 text-slate-950 font-medium" : "text-slate-300 hover:bg-white/10"}`}>
              <Icon size={15} /> <span className="max-sm:hidden">{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
