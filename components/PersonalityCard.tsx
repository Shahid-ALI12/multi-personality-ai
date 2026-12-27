import Link from "next/link";
import type { PersonalityConfig } from "@/lib/types";

const borderAccent: Record<string, string> = {
  emerald: "hover:border-emerald-500/60",
  sky: "hover:border-sky-500/60",
  amber: "hover:border-amber-500/60",
};

const chipAccent: Record<string, string> = {
  emerald: "bg-emerald-500/15 text-emerald-300",
  sky: "bg-sky-500/15 text-sky-300",
  amber: "bg-amber-500/15 text-amber-300",
};

const monogramBg: Record<string, string> = {
  emerald: "bg-emerald-500/20 text-emerald-300",
  sky: "bg-sky-500/20 text-sky-300",
  amber: "bg-amber-500/20 text-amber-300",
};

const textAccent: Record<string, string> = {
  emerald: "text-emerald-400",
  sky: "text-sky-400",
  amber: "text-amber-400",
};

export default function PersonalityCard({ personality }: { personality: PersonalityConfig }) {
  const accent = personality.accentColor;
  return (
    <Link
      href={`/chat?persona=${personality.id}`}
      className={`group flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition ${
        borderAccent[accent] ?? "hover:border-slate-600"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${
            monogramBg[accent] ?? "bg-slate-700 text-slate-200"
          }`}
        >
          {personality.icon}
        </span>
        <span
          className={`text-xs font-medium uppercase tracking-wide ${
            textAccent[accent] ?? "text-slate-400"
          }`}
        >
          {personality.category}
        </span>
      </div>
      <h3 className="text-lg font-semibold text-white">{personality.displayName}</h3>
      <p className="text-sm text-slate-400">{personality.tagline}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
        {personality.knowledgeDomains.slice(0, 3).map((d) => (
          <span
            key={d}
            className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300"
          >
            {d}
          </span>
        ))}
      </div>
      <span
        className={`text-sm font-medium ${
          textAccent[accent] ?? "text-indigo-400"
        } group-hover:underline`}
      >
        Start chat -&gt;
      </span>
    </Link>
  );
}
