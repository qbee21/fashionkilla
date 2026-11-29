import type { Metadata } from "next";
import { connection } from "next/server";
import { AppShell } from "@/components/design-system/app-shell";
import { MannequinStudio } from "@/features/mannequin/components/mannequin-studio";

export const metadata: Metadata = { title: "Мой манекен" };
export const instant = false;

export default async function MannequinPage() {
  await connection();
  return <AppShell activeHref="/mannequin"><main><MannequinStudio /></main></AppShell>;
}
