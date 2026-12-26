"use client";

import { useActionState } from "react";
import { fieldClass, FormMessage } from "@/components/marketing/form-parts";
import { Button } from "@/components/ui/button";
import { DELETE_CONFIRMATION } from "@/lib/validation/account";
import { requestDeletion, type AccountFormState } from "@/server/account/actions";

const initialState: AccountFormState = { status: "idle" };

export function DeletionRequestForm() {
  const [state, action, pending] = useActionState(requestDeletion, initialState);
  return (
    <details>
      <summary className="text-destructive inline-flex min-h-11 cursor-pointer items-center text-sm font-medium underline underline-offset-4">
        Hesabımın silinmesini istiyorum
      </summary>
      <form action={action} className="mt-3 max-w-md space-y-4">
        <p className="text-muted-foreground text-sm leading-relaxed">
          Talebin incelendikten sonra adın, e-posta adresin, profilin ve kurs erişimin kalıcı olarak
          silinir. Sipariş ve fatura kayıtları yasal saklama süresi boyunca tutulur.
        </p>
        <FormMessage state={state} />
        <div className="space-y-1.5">
          <label htmlFor="silme-onay" className="block text-sm font-medium">
            Onaylamak için {DELETE_CONFIRMATION} yaz
          </label>
          <input id="silme-onay" name="confirm" autoComplete="off" className={fieldClass} />
        </div>
        <Button type="submit" size="xl" variant="destructive" disabled={pending}>
          {pending ? "Gönderiliyor…" : "Silme talebi gönder"}
        </Button>
      </form>
    </details>
  );
}
