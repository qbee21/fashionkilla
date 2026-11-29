import type { Metadata } from "next";
import { DemoCreateForm } from "./preview-form";
import { DemoShell } from "../_components/demo-shell";

export const metadata: Metadata = { title: "Новая публикация" };

export default function CreatePage() {
  return (
    <DemoShell activeHref="/create">
      <main className="create-page">
        <header className="create-page__intro"><p className="create-page__eyebrow">Новая публикация</p><h1 className="create-page__title">Поделитесь находкой.</h1><p className="create-page__description">Покажите образ, авторское изделие или новую коллекцию сообществу.</p><div className="create-page__rule" aria-hidden="true"><span /></div></header>
        <section className="create-page__panel" aria-label="Новая публикация"><DemoCreateForm /></section>
      </main>
    </DemoShell>
  );
}
