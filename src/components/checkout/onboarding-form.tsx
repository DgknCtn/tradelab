"use client";

import { useActionState } from "react";
import { FieldError, fieldClass, selectClass } from "@/components/marketing/form-parts";
import { Button } from "@/components/ui/button";
import { MARKET_OPTIONS } from "@/lib/validation/lead";
import { AVAILABILITY, EXPERIENCE_DURATION, WEEKLY_HOURS } from "@/lib/validation/onboarding";
import { submitOnboarding, type OnboardingState } from "@/server/mentorship/onboarding-actions";

const initialState: OnboardingState = { status: "idle" };
const textareaClass = fieldClass.replace("h-12", "min-h-28 py-3");

function Checkboxes({
  name,
  legend,
  options,
  error,
  selected = [],
}: {
  name: string;
  legend: string;
  options: readonly { value: string; label: string }[];
  error?: string;
  selected?: string[];
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              name={name}
              value={o.value}
              defaultChecked={selected.includes(o.value)}
              className="accent-primary size-5"
            />
            {o.label}
          </label>
        ))}
      </div>
      {error ? <FieldError id={`${name}-error`}>{error}</FieldError> : null}
    </fieldset>
  );
}

function Select({
  name,
  label,
  options,
  error,
  value,
}: {
  name: string;
  label: string;
  options: readonly { value: string; label: string }[];
  error?: string;
  value?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={`ob-${name}`} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={`ob-${name}`}
        name={name}
        defaultValue={value ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={selectClass}
      >
        <option value="" disabled>
          Seç
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error ? <FieldError id={`${name}-error`}>{error}</FieldError> : null}
    </div>
  );
}

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState(submitOnboarding, initialState);
  const e = state.fieldErrors ?? {};
  const v = state.values;

  return (
    <form action={formAction} noValidate className="space-y-6">
      <div aria-live="polite">
        {state.status === "error" && state.message ? (
          <p
            role="alert"
            className="border-destructive/30 bg-destructive/5 text-destructive rounded-[10px] border px-4 py-3 text-sm"
          >
            {state.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ob-goal" className="block text-sm font-medium">
          Bu programdan ne elde etmek istiyorsun?
        </label>
        <textarea
          id="ob-goal"
          name="goal"
          maxLength={1000}
          defaultValue={v?.goal}
          aria-invalid={e.goal ? true : undefined}
          aria-describedby={e.goal ? "goal-error" : undefined}
          className={textareaClass}
        />
        {e.goal ? <FieldError id="goal-error">{e.goal}</FieldError> : null}
      </div>

      <Select
        name="experience"
        label="Ne kadar süredir işlem yapıyorsun?"
        options={EXPERIENCE_DURATION}
        error={e.experience}
        value={v?.experience}
      />
      <Checkboxes
        name="markets"
        legend="Hangi piyasalarla ilgileniyorsun?"
        options={MARKET_OPTIONS}
        error={e.markets}
        selected={v?.markets}
      />

      <div className="space-y-1.5">
        <label htmlFor="ob-challenge" className="block text-sm font-medium">
          Şu an en çok zorlandığın konu{" "}
          <span className="text-muted-foreground font-normal">(isteğe bağlı)</span>
        </label>
        <textarea
          id="ob-challenge"
          name="challenge"
          maxLength={1000}
          defaultValue={v?.challenge}
          className={textareaClass}
        />
      </div>

      <Select
        name="weeklyHours"
        label="Haftada ne kadar zaman ayırabilirsin?"
        options={WEEKLY_HOURS}
        error={e.weeklyHours}
        value={v?.weeklyHours}
      />
      <Checkboxes
        name="availability"
        legend="Görüşmeler için uygun zamanların"
        options={AVAILABILITY}
        error={e.availability}
        selected={v?.availability}
      />

      <p className="bg-paper rounded-[10px] px-4 py-3 text-sm leading-relaxed">
        Hesap bakiyesi, aracı kurum giriş bilgisi veya şifre gibi bilgileri paylaşma; programda
        bunlara ihtiyaç yok.
      </p>

      <Button type="submit" size="xl" className="w-full sm:w-auto" disabled={pending}>
        {pending ? "Kaydediliyor…" : "Gönder"}
      </Button>
    </form>
  );
}
