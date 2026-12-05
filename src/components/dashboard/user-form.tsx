"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createUser } from "@/actions/businesses";
import { useFormSubmit } from "@/lib/use-form-submit";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { Alert } from "@/components/ui/misc";

export function UserForm({
  businesses,
  fixedBusinessId,
}: {
  businesses: { id: string; name: string }[];
  fixedBusinessId?: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, onSubmit, pending] = useFormSubmit(createUser);
  const [role, setRole] = useState<"ADMIN" | "NEGOCIO">("NEGOCIO");
  const fe = state && !state.ok ? state.fieldErrors ?? {} : {};

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
      {state && (
        <div className="sm:col-span-2">
          <Alert tone={state.ok ? "green" : "red"}>{state.ok ? state.message : state.error}</Alert>
        </div>
      )}
      <Field label="Nombre *" error={fe.name} htmlFor="u-name">
        <Input id="u-name" name="name" required />
      </Field>
      <Field label="Correo *" error={fe.email} htmlFor="u-email">
        <Input id="u-email" name="email" type="email" required />
      </Field>
      <Field label="Contraseña inicial *" error={fe.password} hint="Mínimo 8 caracteres" htmlFor="u-password">
        <Input id="u-password" name="password" type="text" minLength={8} required autoComplete="new-password" />
      </Field>
      {fixedBusinessId ? (
        <>
          <input type="hidden" name="role" value="NEGOCIO" />
          <input type="hidden" name="businessId" value={fixedBusinessId} />
        </>
      ) : (
        <>
          <Field label="Rol *" error={fe.role} htmlFor="u-role">
            <Select id="u-role" name="role" value={role} onChange={(e) => setRole(e.target.value as "ADMIN" | "NEGOCIO")}>
              <option value="NEGOCIO">Negocio</option>
              <option value="ADMIN">Administrador</option>
            </Select>
          </Field>
          {role === "NEGOCIO" && (
            <Field label="Negocio *" error={fe.businessId} htmlFor="u-business" className="sm:col-span-2">
              <Select id="u-business" name="businessId" defaultValue="">
                <option value="">Selecciona…</option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </>
      )}
      <div className="flex items-end sm:col-span-2 sm:justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Creando…" : "Crear usuario"}
        </Button>
      </div>
    </form>
  );
}
