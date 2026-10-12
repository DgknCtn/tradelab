"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Lock } from "lucide-react";
import { FieldError, fieldClass } from "@/components/marketing/form-parts";
import { Button } from "@/components/ui/button";
import { startCheckout, type CheckoutState } from "@/server/payments/checkout-actions";

const initialState: CheckoutState = { status: "idle" };

type FieldProps = {
  name: string;
  label: string;
  autoComplete: string;
  optional?: boolean;
  type?: string;
  inputMode?: "text" | "tel";
  error?: string;
  defaultValue?: string;
};

function Field({
  name,
  label,
  autoComplete,
  optional,
  type = "text",
  inputMode,
  error,
  defaultValue,
}: FieldProps) {
  const id = `checkout-${name}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {optional ? (
          <span className="text-muted-foreground font-normal"> (isteğe bağlı)</span>
        ) : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        required={!optional}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={fieldClass}
      />
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  );
}

export function CheckoutForm({
  programSlug,
  priceLabel,
  idempotencyKey,
}: {
  programSlug: string;
  priceLabel: string;
  idempotencyKey: string;
}) {
  const [state, formAction, pending] = useActionState(
    startCheckout.bind(null, programSlug),
    initialState,
  );
  // Tek kullanımlık anahtar sunucuda üretilir; ödeme başlatılamazsa sunucu yenisini döner.
  const key = state.values?.idempotencyKey ?? idempotencyKey;

  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};

  return (
    <form action={formAction} noValidate className="space-y-5">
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

      <fieldset className="space-y-5">
        <legend className="text-lg font-semibold">Fatura bilgileri</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            name="firstName"
            label="Ad"
            autoComplete="given-name"
            error={e.firstName}
            defaultValue={v.firstName}
          />
          <Field
            name="lastName"
            label="Soyad"
            autoComplete="family-name"
            error={e.lastName}
            defaultValue={v.lastName}
          />
        </div>
        <Field
          name="city"
          label="Şehir"
          autoComplete="address-level1"
          error={e.city}
          defaultValue={v.city}
        />
        <Field
          name="address"
          label="Adres"
          autoComplete="street-address"
          error={e.address}
          defaultValue={v.address}
        />
        <Field
          name="phone"
          label="Cep telefonu"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          optional
          error={e.phone}
          defaultValue={v.phone}
        />
      </fieldset>

      <div className="space-y-1.5">
        <div className="flex gap-3">
          <input
            id="checkout-contract"
            name="acceptContract"
            type="checkbox"
            required
            defaultChecked={v.acceptContract === "on"}
            aria-invalid={e.acceptContract ? true : undefined}
            aria-describedby={e.acceptContract ? "checkout-contract-error" : undefined}
            className="accent-primary mt-0.5 size-5 shrink-0"
          />
          <label htmlFor="checkout-contract" className="text-sm leading-relaxed">
            <Link
              href="/yasal/on-bilgilendirme"
              target="_blank"
              className="underline underline-offset-2"
            >
              Ön Bilgilendirme Formu
            </Link>
            &apos;nu ve{" "}
            <Link
              href="/yasal/mesafeli-satis"
              target="_blank"
              className="underline underline-offset-2"
            >
              Mesafeli Satış Sözleşmesi
            </Link>
            &apos;ni okudum, onaylıyorum.{" "}
            <Link
              href="/yasal/iade"
              target="_blank"
              className="text-muted-foreground underline underline-offset-2"
            >
              İptal ve iade koşulları
            </Link>
          </label>
        </div>
        {e.acceptContract ? (
          <FieldError id="checkout-contract-error">{e.acceptContract}</FieldError>
        ) : null}
      </div>

      <input type="hidden" name="idempotencyKey" value={key} />

      <Button type="submit" size="xl" className="w-full" disabled={pending}>
        <Lock aria-hidden />
        {pending ? "Ödeme sayfası açılıyor…" : `${priceLabel} öde`}
      </Button>
      <p className="text-muted-foreground text-center text-xs leading-relaxed">
        Ödeme iyzico güvenli ödeme sayfasında alınır. Kart bilgilerin TradeLab tarafından görülmez
        veya saklanmaz.
      </p>
    </form>
  );
}
