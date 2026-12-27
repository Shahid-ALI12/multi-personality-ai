import DisclaimerBanner from "@/components/DisclaimerBanner";
import { PERSONALITIES } from "@/lib/personalities";

export const metadata = { title: "Personalities - Multi-Personality AI" };

export default function PersonalitiesPage() {
  return (
    <div className="flex flex-col gap-8 py-12">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold text-white">The Personalities</h1>
        <p className="max-w-3xl text-slate-400">
          Three AI-generated educational characters, each with a distinct communication
          style, knowledge focus and safety rules. All of them are transparent about
          being AI.
        </p>
      </section>

      <DisclaimerBanner />

      <div className="flex flex-col gap-6">
        {PERSONALITIES.map((p) => (
          <article
            key={p.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold text-slate-900 bg-slate-300">
                {p.icon}
              </span>
              <div>
                <h2 className="text-xl font-semibold text-white">{p.displayName}</h2>
                <p className="text-sm text-slate-400">{p.category}</p>
              </div>
            </div>
            <p className="mb-4 text-sm text-slate-300">{p.description}</p>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-medium text-slate-200">Communication traits</dt>
                <dd className="mt-1">
                  <ul className="list-disc pl-5 text-slate-400">
                    {p.communicationTraits.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-200">Knowledge domains</dt>
                <dd className="mt-1">
                  <ul className="list-disc pl-5 text-slate-400">
                    {p.knowledgeDomains.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-200">Safety rules</dt>
                <dd className="mt-1">
                  <ul className="list-disc pl-5 text-slate-400">
                    {p.guardrails.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-200">Languages</dt>
                <dd className="mt-1 text-slate-400">{p.preferredLanguages.join(", ")}</dd>
              </div>
            </dl>
            <p className="mt-4 rounded-lg bg-slate-800/60 px-3 py-2 text-xs text-slate-400">
              {p.transparencyDisclosure}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
