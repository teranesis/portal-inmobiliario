"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { saveBusiness } from "@/actions/businesses";
import { useFormSubmit } from "@/lib/use-form-submit";
import { CITIES } from "@/lib/constants";
import { formatWhatsapp, isValidWhatsapp, normalizeWhatsapp } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { Alert, Card } from "@/components/ui/misc";

export type BusinessFormData = {
  id?: string;
  name: string;
  whatsapp: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  description?: string | null;
  logo?: string | null;
};

export function BusinessForm({ business, redirectTo }: { business?: BusinessFormData; redirectTo?: string }) {
  const router = useRouter();
  const [state, onSubmit, pending] = useFormSubmit(saveBusiness);
  const [whatsapp, setWhatsapp] = useState(business?.whatsapp ?? "");
  const fe = state && !state.ok ? state.fieldErrors ?? {} : {};

  useEffect(() => {
    if (!state?.ok) return;
    if (redirectTo) router.push(redirectTo);
    router.refresh();
  }, [state, redirectTo, router]);

  const waValid = whatsapp ? isValidWhatsapp(whatsapp) : null;

  return (
    <Card className="p-5 sm:p-6">
      {/* La key vuelve a montar los campos con los datos guardados tras refrescar */}
      <form key={JSON.stringify(business ?? {})} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        {business?.id && <input type="hidden" name="id" value={business.id} />}
        {state && !state.ok && (
          <div className="sm:col-span-2">
            <Alert>{state.error}</Alert>
          </div>
        )}
        {state?.ok && state.message && (
          <div className="sm:col-span-2">
            <Alert tone="green">{state.message}</Alert>
          </div>
        )}

        <Field label="Nombre del negocio *" error={fe.name} htmlFor="name">
          <Input id="name" name="name" defaultValue={business?.name} required />
        </Field>

        <Field
          label="WhatsApp *"
          error={fe.whatsapp ?? (waValid === false ? "Número no válido" : undefined)}
          hint={waValid ? `Se usará: ${formatWhatsapp(normalizeWhatsapp(whatsapp))}` : "Ej: 300 123 4567 (se agrega +57)"}
          htmlFor="whatsapp"
        >
          <Input
            id="whatsapp"
            name="whatsapp"
            inputMode="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="300 123 4567"
            required
          />
        </Field>

        <Field label="Teléfono fijo" error={fe.phone} htmlFor="phone">
          <Input id="phone" name="phone" defaultValue={business?.phone ?? ""} inputMode="tel" />
        </Field>
        <Field label="Correo" error={fe.email} htmlFor="email">
          <Input id="email" name="email" type="email" defaultValue={business?.email ?? ""} />
        </Field>
        <Field label="Ciudad" error={fe.city} htmlFor="city">
          <Select id="city" name="city" defaultValue={business?.city ?? ""}>
            <option value="">—</option>
            {CITIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Dirección" error={fe.address} htmlFor="address">
          <Input id="address" name="address" defaultValue={business?.address ?? ""} />
        </Field>
        <Field label="Descripción" error={fe.description} className="sm:col-span-2" htmlFor="description">
          <Textarea id="description" name="description" rows={3} defaultValue={business?.description ?? ""} />
        </Field>

        <Field label="Logo" error={fe.logo} hint="JPG, PNG o WEBP, máximo 5 MB" className="sm:col-span-2" htmlFor="logo">
          <div className="flex items-center gap-4">
            {business?.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={business.logo} alt="Logo actual" className="h-16 w-16 rounded-lg border object-contain p-1" />
            )}
            <input
              id="logo"
              name="logo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-brand-700"
            />
            {business?.logo && (
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" name="removeLogo" /> Quitar logo
              </label>
            )}
          </div>
        </Field>

        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" disabled={pending}>
            {pending ? "Guardando…" : business?.id ? "Guardar cambios" : "Crear negocio"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
