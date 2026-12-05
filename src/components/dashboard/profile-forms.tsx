"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { changePassword, updateProfile } from "@/actions/businesses";
import { useFormSubmit } from "@/lib/use-form-submit";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form-controls";
import { Alert } from "@/components/ui/misc";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [state, onSubmit, pending] = useFormSubmit(updateProfile);
  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);
  const fe = state && !state.ok ? state.fieldErrors ?? {} : {};

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {state && <Alert tone={state.ok ? "green" : "red"}>{state.ok ? state.message : state.error}</Alert>}
      <Field label="Nombre" error={fe.name} htmlFor="p-name">
        <Input id="p-name" name="name" defaultValue={name} required />
      </Field>
      <Field label="Correo" hint="El correo no se puede cambiar." htmlFor="p-email">
        <Input id="p-email" value={email} disabled readOnly />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, onSubmit, pending] = useFormSubmit(changePassword);
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);
  const fe = state && !state.ok ? state.fieldErrors ?? {} : {};

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4">
      {state && <Alert tone={state.ok ? "green" : "red"}>{state.ok ? state.message : state.error}</Alert>}
      <Field label="Contraseña actual" error={fe.current} htmlFor="pw-current">
        <Input id="pw-current" name="current" type="password" autoComplete="current-password" required />
      </Field>
      <Field label="Nueva contraseña" error={fe.next} hint="Mínimo 8 caracteres" htmlFor="pw-next">
        <Input id="pw-next" name="next" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <Field label="Confirmar nueva contraseña" error={fe.confirm} htmlFor="pw-confirm">
        <Input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Actualizando…" : "Cambiar contraseña"}
        </Button>
      </div>
    </form>
  );
}
