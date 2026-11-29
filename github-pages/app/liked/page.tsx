import type { Metadata } from "next";
import { DemoFeed } from "../_components/demo-feed";
import { DemoShell } from "../_components/demo-shell";

export const metadata: Metadata = { title: "Лайкнутое" };

export default function LikedPage() {
  return (
    <DemoShell activeHref="/liked">
      <div className="mx-auto w-full max-w-[1800px] px-4 pb-28 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <div className="mb-8"><p className="text-xs font-bold tracking-[0.16em] text-accent uppercase">Ваше пространство</p><h1 className="mt-3 font-display text-5xl leading-[0.95] text-ink sm:text-6xl">Лайкнутое.</h1><p className="mt-4 text-sm leading-6 text-muted-ink">Идеи, которые вам понравились, собраны здесь.</p></div>
        <DemoFeed likedOnly />
      </div>
    </DemoShell>
  );
}
