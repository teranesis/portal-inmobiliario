"use client";

import { useState, useTransition, type FormEvent } from "react";

/**
 * Envía un formulario a una Server Action sin el reinicio automático de React 19,
 * así el usuario no pierde lo que escribió cuando hay errores de validación.
 */
export function useFormSubmit<S>(action: (prev: S | undefined, formData: FormData) => Promise<S | undefined>) {
  const [state, setState] = useState<S | undefined>(undefined);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await action(state, formData);
      setState(result);
    });
  }

  return [state, onSubmit, pending] as const;
}
