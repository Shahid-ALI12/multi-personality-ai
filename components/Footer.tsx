export default function Footer() {
  return (
    <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
      <p className="mx-auto max-w-3xl px-4">
        Multi-Personality AI - all personalities are AI-generated educational characters
        inspired by publicly documented communication styles. No real person is speaking
        and no real person endorses this platform.
      </p>
      <p className="mt-2">
        MVP v0.1 - Built with Next.js -{" "}
        <a
          className="underline transition hover:text-slate-300"
          href="https://github.com/Shahid-ALI12/multi-personality-ai"
          target="_blank"
          rel="noopener noreferrer"
        >
          Source code
        </a>
      </p>
    </footer>
  );
}
