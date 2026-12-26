"use client";

import { startTransition, useActionState } from "react";
import { fieldClass, FormMessage, selectClass } from "@/components/marketing/form-parts";
import { Button } from "@/components/ui/button";
import { EXPERIENCE_OPTIONS, MARKET_OPTIONS } from "@/lib/validation/lead";
import { updateProfile, type AccountFormState } from "@/server/account/actions";

const initialState: AccountFormState = { status: "idle" };

function Select({
  id,
  name,
  label,
  value,
  options,
}: {
  id: string;
  name: string;
  label: string;
  value: string | null;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select id={id} name={name} defaultValue={value ?? ""} className={selectClass}>
        <option value="">Belirtmek istemiyorum</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ProfileForm({
  name,
  marketInterest,
  experienceLevel,
}: {
  name: string | null;
  marketInterest: string | null;
  experienceLevel: string | null;
}) {
  const [state, dispatch, pending] = useActionState(updateProfile, initialState);
  return (
    <form
      action={dispatch}
      // onSubmit: React'in form action sonrası alanları eski değerlere sıfırlamasını önler.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => dispatch(fd));
      }}
      className="space-y-5"
    >
      <FormMessage state={state} />
      <div className="space-y-1.5">
        <label htmlFor="hesap-ad" className="block text-sm font-medium">
          Ad
        </label>
        <input
          id="hesap-ad"
          name="name"
          type="text"
          autoComplete="given-name"
          maxLength={80}
          defaultValue={name ?? ""}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          id="hesap-piyasa"
          name="marketInterest"
          label="İlgilendiğin piyasa"
          value={marketInterest}
          options={MARKET_OPTIONS}
        />
        <Select
          id="hesap-deneyim"
          name="experienceLevel"
          label="Deneyim seviyen"
          value={experienceLevel}
          options={EXPERIENCE_OPTIONS}
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="xl" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Bilgileri kaydet"}
        </Button>
        <p role="status" className="text-primary text-sm font-medium">
          {state.status === "ok" && !pending ? state.message : null}
        </p>
      </div>
    </form>
  );
}
