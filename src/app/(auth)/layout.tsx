import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-canvas px-5 py-6 sm:px-8"><header className="mx-auto max-w-6xl"><Link href="/" className="text-sm font-bold tracking-[0.13em] text-ink">FASHION KILLA</Link></header><main className="mx-auto flex min-h-[calc(100vh-88px)] max-w-md items-center py-14">{children}</main></div>;
}
