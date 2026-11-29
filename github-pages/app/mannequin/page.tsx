import type { Metadata } from "next";
import { MannequinStudio } from "@/features/mannequin/components/mannequin-studio";
import { DemoShell } from "../_components/demo-shell";

export const metadata: Metadata = { title: "Мой манекен" };

export default function MannequinPage() {
  return <DemoShell activeHref="/mannequin"><main><MannequinStudio /></main></DemoShell>;
}
