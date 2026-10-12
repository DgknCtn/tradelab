"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { requestLoginLink, type FormState } from "@/server/leads/actions";
import { FieldError, FormMessage, fieldClass, Honeypot } from "./form-parts";
import { NextPathField } from "./next-path-field";

const initialState: FormState = { status: "idle" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(requestLoginLink, initialState);
  const error = state.fieldErrors?.email;

  return (
    <form action={formAction} noValidate className="space-y-5">
      <FormMessage state={state} />
      <div className="space-y-1.5">
        <label htmlFor="login-email" className="block text-sm font-medium">
          E-posta adresin
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          defaultValue={state.values?.email}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "login-email-error" : undefined}
          className={fieldClass}
        />
        {error ? <FieldError id="login-email-error">{error}</FieldError> : null}
      </div>
      <Honeypot />
      <NextPathField />
      <Button type="submit" size="xl" className="w-full" disabled={pending}>
        {pending ? "Gönderiliyor…" : "Giriş bağlantısı gönder"}
      </Button>
    </form>
  );
}
