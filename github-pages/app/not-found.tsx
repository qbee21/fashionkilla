import Link from "next/link";

export default function NotFound() {
  return <main className="grid min-h-screen place-items-center bg-canvas px-6 text-center"><div><p className="text-xs font-bold tracking-[0.18em] text-accent uppercase">404</p><h1 className="mt-3 font-display text-5xl text-ink">Страница не найдена.</h1><Link href="/" className="mt-8 inline-flex bg-accent px-6 py-3 text-sm font-semibold text-on-accent">На главную</Link></div></main>;
}
