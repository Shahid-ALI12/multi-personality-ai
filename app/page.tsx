import Link from "next/link";
import DisclaimerBanner from "@/components/DisclaimerBanner";
import PersonalityCard from "@/components/PersonalityCard";
import { PERSONALITIES } from "@/lib/personalities";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-12 py-12">
      <section className="flex flex-col items-center gap-5 text-center">
        <span className="rounded-full border border-indigo-500/40 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300">
          One Platform, Multiple Perspectives
        </span>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Ask. Learn. See every angle.
        </h1>
        <p className="max-w-2xl text-base text-slate-400">
          Multi-Personality AI gives you three AI-generated educational characters - a
          religious scholar style persona, a scientist &amp; thinker, and a business
          &amp; software mentor - so you can explore one question from different
          perspectives.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/chat"
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Start chatting
          </Link>
          <Link
            href="/personalities"
            className="rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            Meet the personalities
          </Link>
        </div>
      </section>

      <DisclaimerBanner />

      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-semibold text-white">Choose your perspective</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PERSONALITIES.map((p) => (
            <PersonalityCard key={p.id} personality={p} />
          ))}
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        {[
          {
            title: "Transparent by design",
            body: "Every persona is clearly labeled as AI-generated. We never impersonate real people and never use voice or identity cloning.",
          },
          {
            title: "Style never beats facts",
            body: "Personas must cite sources precisely and say honestly when they are unsure. Communication style never overrides accuracy.",
          },
          {
            title: "Multi-provider engine",
            body: "The AI layer supports OpenAI-compatible APIs, Google Gemini and Anthropic with automatic fallback between providers.",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <h3 className="mb-2 font-semibold text-white">{f.title}</h3>
            <p className="text-sm text-slate-400">{f.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
