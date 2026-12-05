"use client";

import { loginAction } from "@/actions/auth";
import { useFormSubmit } from "@/lib/use-form-submit";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form-controls";
import { Alert } from "@/components/ui/misc";

export function LoginForm() {
  const [state, onSubmit, pending] = useFormSubmit(loginAction);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {state?.error && <Alert>{state.error}</Alert>}
      <Field label="Correo electrónico" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
      </Field>
      <Field label="Contraseña" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
