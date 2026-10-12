"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { sendClientEvent } from "@/lib/client-events";
import { EXPERIENCE_OPTIONS, MARKET_OPTIONS } from "@/lib/validation/lead";
import { registerLead, type FormState } from "@/server/leads/actions";
import { FieldError, FormMessage, fieldClass, Honeypot } from "./form-parts";
import { NextPathField } from "./next-path-field";

const initialState: FormState = { status: "idle" };

export function LeadForm({ submitLabel }: { submitLabel: string }) {
  const [state, formAction, pending] = useActionState(registerLead, initialState);
  const started = useRef(false);
  const errors = state.fieldErrors ?? {};
  const v = state.values ?? {};

  function onFirstInteraction() {
    if (started.current) return;
    started.current = true;
    sendClientEvent("lead_form_started");
  }

  return (
    <form action={formAction} onFocus={onFirstInteraction} noValidate className="space-y-5">
      <FormMessage state={state} />

      <div className="space-y-1.5">
        <label htmlFor="lead-email" className="block text-sm font-medium">
          E-posta adresin
        </label>
        <input
          id="lead-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          defaultValue={v.email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "lead-email-error" : "lead-email-help"}
          className={fieldClass}
        />
        {errors.email ? (
          <FieldError id="lead-email-error">{errors.email}</FieldError>
        ) : (
          <p id="lead-email-help" className="text-muted-foreground text-sm">
            Kursa giriş bağlantısını bu adrese göndereceğiz.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="lead-name" className="block text-sm font-medium">
          Adın <span className="text-muted-foreground font-normal">(isteğe bağlı)</span>
        </label>
        <input
          id="lead-name"
          name="name"
          type="text"
          autoComplete="given-name"
          maxLength={80}
          defaultValue={v.name}
          className={fieldClass}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="lead-market" className="block text-sm font-medium">
            İlgilendiğin piyasa{" "}
            <span className="text-muted-foreground font-normal">(isteğe bağlı)</span>
          </label>
          <select
            id="lead-market"
            name="marketInterest"
            defaultValue={v.marketInterest ?? ""}
            className={fieldClass}
          >
            <option value="">Seçmek istemiyorum</option>
            {MARKET_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="lead-experience" className="block text-sm font-medium">
            Deneyim seviyen{" "}
            <span className="text-muted-foreground font-normal">(isteğe bağlı)</span>
          </label>
          <select
            id="lead-experience"
            name="experienceLevel"
            defaultValue={v.experienceLevel ?? ""}
            className={fieldClass}
          >
            <option value="">Seçmek istemiyorum</option>
            {EXPERIENCE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pazarlama izni: ayrı ve varsayılan olarak işaretsiz (claude.md 5.4, KVKK). */}
      <div className="flex gap-3">
        <input
          id="lead-marketing"
          name="marketingEmail"
          type="checkbox"
          defaultChecked={v.marketingEmail === "on"}
          className="accent-primary mt-0.5 size-5 shrink-0"
        />
        <label htmlFor="lead-marketing" className="text-sm leading-relaxed">
          Yeni dersler ve eğitim içerikleri hakkında e-posta almak istiyorum.{" "}
          <span className="text-muted-foreground">
            İsteğe bağlı; istediğin zaman çıkabilirsin.{" "}
            <Link href="/yasal/kvkk" className="underline underline-offset-2">
              Ayrıntılar
            </Link>
          </span>
        </label>
      </div>

      <Honeypot />
      <NextPathField />

      <Button type="submit" size="xl" className="w-full" disabled={pending}>
        {pending ? "Gönderiliyor…" : submitLabel}
      </Button>

      <p className="text-muted-foreground text-xs leading-relaxed">
        Kaydolarak{" "}
        <Link href="/yasal/kullanim" className="underline underline-offset-2">
          Kullanım Koşulları
        </Link>
        &apos;nı kabul etmiş olursun. Kişisel verilerinin nasıl işlendiğini{" "}
        <Link href="/yasal/kvkk" className="underline underline-offset-2">
          Aydınlatma Metni
        </Link>
        &apos;nde okuyabilirsin.
      </p>
    </form>
  );
}
