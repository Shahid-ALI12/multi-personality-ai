import { Suspense } from "react";
import ChatWindow from "@/components/ChatWindow";
import DisclaimerBanner from "@/components/DisclaimerBanner";

export const metadata = { title: "Chat - Multi-Personality AI" };

export default function ChatPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 py-8">
      <DisclaimerBanner />
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">
            Loading chat...
          </div>
        }
      >
        <ChatWindow />
      </Suspense>
    </div>
  );
}
