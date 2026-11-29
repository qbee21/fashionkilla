"use client";

import { Expand, LoaderCircle, RotateCcw, Ruler, Sparkles, UserRound, Weight } from "lucide-react";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { toLocalMannequinShape } from "../local-provider";
import { mannequinBuilds, mannequinInputSchema, type MannequinBuild, type MannequinInput, type MannequinSex } from "../schemas";
import type { MannequinView } from "./mannequin-canvas";

const MannequinCanvas = dynamic(
  () => import("./mannequin-canvas").then((module) => module.MannequinCanvas),
  { ssr: false, loading: () => <div className="mannequin-canvas__loading"><LoaderCircle aria-hidden="true" /><span>Готовим сцену...</span></div> },
);

const buildLabels: Record<MannequinBuild, string> = {
  slim: "Худощавое", lean: "Стройное", average: "Среднее", athletic: "Спортивное", solid: "Плотное", full: "Полное",
};

const initialInput: MannequinInput = { sex: "male", heightCm: 180, weightKg: 70, build: "lean", bodyFatPercent: 15 };

export function MannequinStudio() {
  const [input, setInput] = useState<MannequinInput>(initialInput);
  const [draft, setDraft] = useState<MannequinInput>(initialInput);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [view, setView] = useState<MannequinView>("front");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof MannequinInput, string>>>({});
  const shape = useMemo(() => toLocalMannequinShape(input), [input]);

  function updateNumber(field: "heightCm" | "weightKg" | "bodyFatPercent" | "chestCm" | "waistCm" | "hipsCm" | "shouldersCm", value: string) {
    setDraft((current) => ({ ...current, [field]: value === "" ? undefined : Number(value) }));
  }

  function createMannequin() {
    const result = mannequinInputSchema.safeParse(draft);
    if (!result.success) {
      const nextErrors: Partial<Record<keyof MannequinInput, string>> = {};
      result.error.issues.forEach((issue) => { const field = issue.path[0] as keyof MannequinInput; nextErrors[field] = issue.message; });
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setIsGenerating(true);
    window.setTimeout(() => {
      setInput(result.data);
      setSubmitted(true);
      setIsGenerating(false);
    }, 680);
  }

  return <div className="mannequin-page">
    <section className="mannequin-page__intro">
      <p className="mannequin-page__eyebrow"><Sparkles size={14} aria-hidden="true" />Личная примерочная</p>
      <h1>Создай свой<br />3D-манекен.</h1>
      <p>Укажи несколько параметров — мы создадим обезличенную модель твоей фигуры для будущей виртуальной примерки одежды.</p>
      <div className="mannequin-page__promise"><span aria-hidden="true" />Без фото и личных данных — только параметры фигуры.</div>
    </section>

    <section className="mannequin-workspace" aria-label="Создание 3D-манекена">
      <form className="mannequin-form" onSubmit={(event) => { event.preventDefault(); createMannequin(); }} noValidate aria-busy={isGenerating}>
        <div className="mannequin-form__head">
          <div><p className="mannequin-form__eyebrow">Параметры тела</p><h2>Начнём с основы</h2></div>
          <span className="mannequin-form__required">* обязательные</span>
        </div>

        <fieldset className="mannequin-form__field mannequin-form__field--choice">
          <legend>Тип модели <span aria-hidden="true">*</span></legend>
          <div className="mannequin-form__segment" role="radiogroup" aria-label="Тип модели">
            {(["female", "male"] as MannequinSex[]).map((sex) => <button key={sex} type="button" role="radio" aria-checked={draft.sex === sex} className={draft.sex === sex ? "is-selected" : ""} onClick={() => setDraft((current) => ({ ...current, sex }))}>{sex === "female" ? "Женская" : "Мужская"}</button>)}
          </div>
        </fieldset>

        <div className="mannequin-form__measurements">
          <NumberField icon={<Ruler aria-hidden="true" />} label="Рост" unit="см" value={draft.heightCm} onChange={(value) => updateNumber("heightCm", value)} error={errors.heightCm} min={130} max={230} required />
          <NumberField icon={<Weight aria-hidden="true" />} label="Вес" unit="кг" value={draft.weightKg} onChange={(value) => updateNumber("weightKg", value)} error={errors.weightKg} min={35} max={250} required />
        </div>

        <fieldset className="mannequin-form__field mannequin-form__field--choice">
          <legend>Телосложение <span aria-hidden="true">*</span></legend>
          <div className="mannequin-form__builds" role="radiogroup" aria-label="Телосложение">
            {mannequinBuilds.map((build) => <button key={build} type="button" role="radio" aria-checked={draft.build === build} className={draft.build === build ? "is-selected" : ""} onClick={() => setDraft((current) => ({ ...current, build }))}>{buildLabels[build]}</button>)}
          </div>
        </fieldset>

        <div className="mannequin-form__field mannequin-form__fat">
          <label htmlFor="body-fat">Процент жира <span className="mannequin-form__optional">необязательно</span></label>
          <div className="mannequin-form__number"><input id="body-fat" type="number" min="3" max="60" inputMode="decimal" value={draft.bodyFatPercent ?? ""} onChange={(event) => updateNumber("bodyFatPercent", event.target.value)} placeholder="15" /><span>%</span></div>
          <p>Можно указать приблизительно — это поможет уточнить силуэт.</p>
        </div>

        <div className="mannequin-form__advanced">
          <button type="button" className="mannequin-form__advanced-toggle" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen}><span>Уточнить фигуру</span><span>необязательно</span><span className={advancedOpen ? "mannequin-form__chevron is-open" : "mannequin-form__chevron"} aria-hidden="true">⌄</span></button>
          {advancedOpen ? <div className="mannequin-form__advanced-fields">
            <p>Эти мерки сделают пропорции точнее. Измеряй лентой по самой выступающей части.</p>
            <div className="mannequin-form__measurements mannequin-form__measurements--advanced">
              <NumberField label="Грудь" unit="см" value={draft.chestCm} onChange={(value) => updateNumber("chestCm", value)} error={errors.chestCm} min={45} max={200} />
              <NumberField label="Талия" unit="см" value={draft.waistCm} onChange={(value) => updateNumber("waistCm", value)} error={errors.waistCm} min={45} max={200} />
              <NumberField label="Бёдра" unit="см" value={draft.hipsCm} onChange={(value) => updateNumber("hipsCm", value)} error={errors.hipsCm} min={45} max={200} />
              <NumberField label="Плечи" unit="см" value={draft.shouldersCm} onChange={(value) => updateNumber("shouldersCm", value)} error={errors.shouldersCm} min={25} max={80} />
            </div>
          </div> : null}
        </div>

        <div className="mannequin-form__footer">
          <p>Модель создаётся по приблизительным параметрам и не является медицинским измерением.</p>
          <button className="mannequin-form__submit" type="submit" disabled={isGenerating}>{isGenerating ? <><LoaderCircle className="animate-spin" aria-hidden="true" />Создаём...</> : <><UserRound aria-hidden="true" />{submitted ? "Обновить манекен" : "Создать манекен"}</>}</button>
        </div>
      </form>

      <div className={isFullscreen ? "mannequin-preview mannequin-preview--fullscreen" : "mannequin-preview"}>
        <div className="mannequin-preview__topbar"><div><span className={isGenerating ? "mannequin-preview__status mannequin-preview__status--loading" : "mannequin-preview__status"}>{isGenerating ? "Создаём модель" : submitted ? "Манекен готов" : "Живой предпросмотр"}</span><p>{input.heightCm} см · {input.weightKg} кг · {buildLabels[input.build]}</p></div><button type="button" className="mannequin-preview__icon-button" aria-label={isFullscreen ? "Выйти из полноэкранного режима" : "Открыть на весь экран"} onClick={() => setIsFullscreen((open) => !open)}><Expand size={18} aria-hidden="true" /></button></div>
        <div className="mannequin-preview__canvas"><MannequinCanvas shape={shape} view={view} /></div>
        <div className="mannequin-preview__controls"><div className="mannequin-preview__views" aria-label="Ракурс манекена">{(["front", "side", "back"] as MannequinView[]).map((item) => <button type="button" key={item} className={view === item ? "is-selected" : ""} onClick={() => setView(item)}>{item === "front" ? "Спереди" : item === "side" ? "Сбоку" : "Сзади"}</button>)}</div><button type="button" className="mannequin-preview__reset" onClick={() => setView("front")}><RotateCcw size={15} aria-hidden="true" />Сбросить вид</button></div>
        <p className="mannequin-preview__hint">Потяни, чтобы повернуть · прокрути, чтобы приблизить</p>
      </div>
    </section>
  </div>;
}

function NumberField({ icon, label, unit, value, onChange, error, min, max, required = false }: { icon?: React.ReactNode; label: string; unit: string; value: number | undefined; onChange: (value: string) => void; error?: string; min: number; max: number; required?: boolean }) {
  const id = `mannequin-${label.toLowerCase()}`;
  return <label className={error ? "mannequin-form__measure mannequin-form__measure--error" : "mannequin-form__measure"} htmlFor={id}>
    <span className="mannequin-form__measure-label">{icon}{label}{required ? <em aria-hidden="true">*</em> : null}</span>
    <span className="mannequin-form__number"><input id={id} type="number" min={min} max={max} inputMode="decimal" value={value ?? ""} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} /><span>{unit}</span></span>
    {error ? <small id={`${id}-error`}>{error}</small> : null}
  </label>;
}
