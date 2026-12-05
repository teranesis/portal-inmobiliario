"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, ImagePlus, MapPin, Star, X } from "lucide-react";
import { saveProperty } from "@/actions/properties";
import { propertySchema } from "@/lib/validations";
import { AMENITIES, CITIES, DEFAULT_CENTER, OPERATIONS, OPERATION_LABELS, PROPERTY_TYPES, TYPE_LABELS } from "@/lib/constants";
import { cn, formatCOP, formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { Alert, Card } from "@/components/ui/misc";
import { LocationPickerMap } from "@/components/map";

export type PropertyFormValues = {
  title: string;
  description: string;
  type: string;
  operation: string;
  price: string;
  adminFee: string;
  builtArea: string;
  privateArea: string;
  bedrooms: string;
  bathrooms: string;
  parking: string;
  stratum: string;
  floor: string;
  age: string;
  city: string;
  neighborhood: string;
  address: string;
  latitude: string;
  longitude: string;
  amenities: string[];
  businessId: string;
};

type ImageItem =
  | { key: string; kind: "existing"; id: string; url: string }
  | { key: string; kind: "new"; file: File; url: string };

const STEPS = ["Datos básicos", "Características", "Ubicación", "Fotos", "Revisión"] as const;

const STEP_FIELDS: (keyof PropertyFormValues)[][] = [
  ["title", "description", "type", "operation", "price", "adminFee", "businessId"],
  ["builtArea", "privateArea", "bedrooms", "bathrooms", "parking", "stratum", "floor", "age", "amenities"],
  ["city", "neighborhood", "address", "latitude", "longitude"],
  [],
  [],
];

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const EMPTY: PropertyFormValues = {
  title: "",
  description: "",
  type: "APARTAMENTO",
  operation: "VENTA",
  price: "",
  adminFee: "",
  builtArea: "",
  privateArea: "",
  bedrooms: "0",
  bathrooms: "0",
  parking: "0",
  stratum: "",
  floor: "",
  age: "",
  city: "Bogotá",
  neighborhood: "",
  address: "",
  latitude: "",
  longitude: "",
  amenities: [],
  businessId: "",
};

export function PropertyForm({
  propertyId,
  initial,
  initialImages = [],
  initialStatus,
  businesses,
  isAdmin,
}: {
  propertyId?: number;
  initial?: Partial<PropertyFormValues>;
  initialImages?: { id: string; url: string; isCover: boolean }[];
  initialStatus?: string;
  businesses: { id: string; name: string }[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [dragOver, setDragOver] = useState(false);
  const dragIndex = useRef<number | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<ImageItem[]>(() =>
    initialImages.map((img) => ({ key: img.id, kind: "existing", id: img.id, url: img.url })),
  );
  const [coverKey, setCoverKey] = useState<string | null>(
    () => initialImages.find((i) => i.isCover)?.id ?? initialImages[0]?.id ?? null,
  );

  const {
    register,
    trigger,
    getValues,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<PropertyFormValues>({
    defaultValues: { ...EMPTY, businessId: isAdmin ? "" : "", ...initial },
    resolver: zodResolver(propertySchema) as unknown as Resolver<PropertyFormValues>,
    mode: "onTouched",
  });

  // Liberar las URLs temporales de las fotos nuevas
  useEffect(() => {
    return () => images.forEach((i) => i.kind === "new" && URL.revokeObjectURL(i.url));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const values = watch();
  const cityInfo = CITIES.find((c) => c.name === values.city) ?? DEFAULT_CENTER;
  const location =
    values.latitude && values.longitude ? { lat: Number(values.latitude), lng: Number(values.longitude) } : null;

  const err = (name: keyof PropertyFormValues) => errors[name]?.message as string | undefined;

  async function next() {
    const ok = await trigger(STEP_FIELDS[step]);
    if (!ok) return;
    if (isAdmin && step === 0 && !getValues("businessId")) {
      setError("businessId", { message: "Selecciona el negocio" });
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  // ---------- Fotos ----------
  function addFiles(list: FileList | File[]) {
    setImageError(null);
    const accepted: ImageItem[] = [];
    const problems: string[] = [];
    for (const file of Array.from(list)) {
      if (!ALLOWED.includes(file.type)) problems.push(`${file.name}: formato no permitido`);
      else if (file.size > MAX_SIZE) problems.push(`${file.name}: supera 5 MB`);
      else accepted.push({ key: crypto.randomUUID(), kind: "new", file, url: URL.createObjectURL(file) });
    }
    if (images.length + accepted.length > 20) {
      problems.push("Máximo 20 fotos por propiedad");
      accepted.splice(20 - images.length);
    }
    if (problems.length) setImageError(problems.join(" · "));
    setImages((prev) => [...prev, ...accepted]);
    if (!coverKey && accepted[0]) setCoverKey(accepted[0].key);
  }

  function removeImage(key: string) {
    setImages((prev) => {
      const item = prev.find((i) => i.key === key);
      if (item?.kind === "new") URL.revokeObjectURL(item.url);
      const rest = prev.filter((i) => i.key !== key);
      if (coverKey === key) setCoverKey(rest[0]?.key ?? null);
      return rest;
    });
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= images.length || from === to) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(from, 1);
      copy.splice(to, 0, item);
      return copy;
    });
  }

  // ---------- Guardar ----------
  async function submit(status: "BORRADOR" | "PUBLICADA") {
    setServerError(null);
    for (const [i, fields] of STEP_FIELDS.entries()) {
      if (fields.length && !(await trigger(fields))) {
        setStep(i);
        setServerError("Hay campos con errores. Revisa este paso.");
        return;
      }
    }
    if (isAdmin && !getValues("businessId")) {
      setStep(0);
      setError("businessId", { message: "Selecciona el negocio" });
      return;
    }
    if (status === "PUBLICADA" && images.length === 0) {
      setStep(3);
      setImageError("Agrega al menos una foto para publicar.");
      return;
    }

    const fd = new FormData();
    if (propertyId) fd.set("id", String(propertyId));
    fd.set("data", JSON.stringify({ ...getValues(), status }));
    let newIndex = 0;
    const order = images.map((img) => {
      if (img.kind === "existing") return { kind: "existing", id: img.id };
      fd.append("files", img.file);
      return { kind: "new", index: newIndex++ };
    });
    fd.set("images", JSON.stringify(order));
    fd.set("cover", String(Math.max(0, images.findIndex((i) => i.key === coverKey))));

    startTransition(async () => {
      const result = await saveProperty(fd);
      if (!result.ok) {
        setServerError(result.error);
        if (result.fieldErrors) {
          for (const [field, message] of Object.entries(result.fieldErrors)) {
            setError(field as keyof PropertyFormValues, { message });
          }
          const firstBad = STEP_FIELDS.findIndex((fields) => fields.some((f) => result.fieldErrors?.[f]));
          if (firstBad >= 0) setStep(firstBad);
        }
        return;
      }
      router.push("/dashboard/propiedades");
      router.refresh();
    });
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Indicador de pasos */}
      <ol className="mb-6 grid grid-cols-5 gap-2">
        {STEPS.map((label, i) => {
          const hasError = STEP_FIELDS[i].some((f) => errors[f]);
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => (i < step ? setStep(i) : undefined)}
                className={cn(
                  "w-full border-t-4 pt-2 text-left text-xs font-medium sm:text-sm",
                  i <= step ? "border-brand-600 text-brand-700" : "border-slate-200 text-slate-400",
                  hasError && "border-red-500 text-red-600",
                  i < step && "cursor-pointer",
                )}
              >
                <span className="hidden sm:inline">Paso {i + 1}. </span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      {serverError && (
        <div className="mb-4">
          <Alert>{serverError}</Alert>
        </div>
      )}

      <Card className="p-5 sm:p-6">
        {/* Paso 1 */}
        <div className={cn("grid gap-4 sm:grid-cols-2", step !== 0 && "hidden")}>
          <Field label="Título del anuncio *" error={err("title")} className="sm:col-span-2" htmlFor="title">
            <Input id="title" {...register("title")} placeholder="Ej: Apartamento con balcón y vista en Chicó Norte" />
          </Field>
          <Field label="Tipo de inmueble *" error={err("type")} htmlFor="type">
            <Select id="type" {...register("type")}>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Operación *" error={err("operation")} htmlFor="operation">
            <Select id="operation" {...register("operation")}>
              {OPERATIONS.map((o) => (
                <option key={o} value={o}>
                  {OPERATION_LABELS[o]}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label={values.operation === "ARRIENDO" ? "Canon mensual (COP) *" : "Precio de venta (COP) *"}
            error={err("price")}
            hint={values.price ? formatCOP(Number(values.price)) : undefined}
            htmlFor="price"
          >
            <Input id="price" type="number" min={0} step={1000} {...register("price")} placeholder="350000000" />
          </Field>
          <Field
            label="Valor administración (COP)"
            error={err("adminFee")}
            hint={values.adminFee ? formatCOP(Number(values.adminFee)) : "Opcional"}
            htmlFor="adminFee"
          >
            <Input id="adminFee" type="number" min={0} step={1000} {...register("adminFee")} />
          </Field>
          {isAdmin && (
            <Field label="Negocio / anunciante *" error={err("businessId")} className="sm:col-span-2" htmlFor="businessId">
              <Select id="businessId" {...register("businessId")}>
                <option value="">Selecciona un negocio…</option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label="Descripción *" error={err("description")} className="sm:col-span-2" htmlFor="description">
            <Textarea
              id="description"
              rows={6}
              {...register("description")}
              placeholder="Describe el inmueble: distribución, acabados, iluminación, cercanías, transporte…"
            />
          </Field>
        </div>

        {/* Paso 2 */}
        <div className={cn("space-y-6", step !== 1 && "hidden")}>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Área construida (m²)" error={err("builtArea")} htmlFor="builtArea">
              <Input id="builtArea" type="number" min={0} step="0.01" {...register("builtArea")} />
            </Field>
            <Field label="Área privada (m²)" error={err("privateArea")} htmlFor="privateArea">
              <Input id="privateArea" type="number" min={0} step="0.01" {...register("privateArea")} />
            </Field>
            <Field label="Habitaciones" error={err("bedrooms")} htmlFor="bedrooms">
              <Input id="bedrooms" type="number" min={0} {...register("bedrooms")} />
            </Field>
            <Field label="Baños" error={err("bathrooms")} htmlFor="bathrooms">
              <Input id="bathrooms" type="number" min={0} {...register("bathrooms")} />
            </Field>
            <Field label="Parqueaderos" error={err("parking")} htmlFor="parking">
              <Input id="parking" type="number" min={0} {...register("parking")} />
            </Field>
            <Field label="Estrato" error={err("stratum")} htmlFor="stratum">
              <Select id="stratum" {...register("stratum")}>
                <option value="">—</option>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Piso" error={err("floor")} htmlFor="floor">
              <Input id="floor" type="number" min={0} {...register("floor")} />
            </Field>
            <Field label="Antigüedad (años)" error={err("age")} htmlFor="age">
              <Input id="age" type="number" min={0} {...register("age")} />
            </Field>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">Amenidades</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {AMENITIES.map((a) => (
                <label
                  key={a}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50"
                >
                  <input type="checkbox" value={a} {...register("amenities")} className="accent-brand-600" />
                  {a}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Paso 3 */}
        <div className={cn("space-y-4", step !== 2 && "hidden")}>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Ciudad *" error={err("city")} htmlFor="city">
              <Select id="city" {...register("city")}>
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Barrio *" error={err("neighborhood")} htmlFor="neighborhood">
              <Input id="neighborhood" {...register("neighborhood")} placeholder="Ej: Chicó Norte" />
            </Field>
            <Field label="Dirección" error={err("address")} hint="Opcional. No se muestra completa al público." htmlFor="address">
              <Input id="address" {...register("address")} placeholder="Calle 100 # 15-20" />
            </Field>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-1 text-sm font-medium text-slate-700">
              <MapPin className="h-4 w-4" /> Haz clic en el mapa para marcar la ubicación (puedes arrastrar el marcador)
            </p>
            {step === 2 && (
              <LocationPickerMap
                center={{ lat: cityInfo.lat, lng: cityInfo.lng }}
                value={location}
                onChange={(lat, lng) => {
                  setValue("latitude", String(lat), { shouldDirty: true });
                  setValue("longitude", String(lng), { shouldDirty: true });
                }}
              />
            )}
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              {location ? (
                <>
                  <span>
                    Lat {values.latitude} · Lng {values.longitude}
                  </span>
                  <button
                    type="button"
                    className="text-red-600 hover:underline"
                    onClick={() => {
                      setValue("latitude", "");
                      setValue("longitude", "");
                    }}
                  >
                    Quitar ubicación
                  </button>
                </>
              ) : (
                <span>Sin ubicación marcada (la propiedad no aparecerá en el mapa de búsqueda).</span>
              )}
            </div>
          </div>
        </div>

        {/* Paso 4 */}
        <div className={cn("space-y-4", step !== 3 && "hidden")}>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInput.current?.click()}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
              dragOver ? "border-brand-500 bg-brand-50" : "border-slate-300 hover:border-brand-400 hover:bg-slate-50",
            )}
          >
            <ImagePlus className="h-10 w-10 text-brand-500" />
            <p className="mt-2 font-medium text-slate-800">Arrastra tus fotos aquí o haz clic para seleccionarlas</p>
            <p className="text-xs text-slate-500">JPG, PNG o WEBP · máximo 5 MB por foto · hasta 20 fotos</p>
            <input
              ref={fileInput}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>
          {imageError && <Alert>{imageError}</Alert>}

          {images.length > 0 && (
            <>
              <p className="text-xs text-slate-500">
                Arrastra las fotos para cambiar el orden. La marcada con ★ es la portada.
              </p>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img, i) => (
                  <li
                    key={img.key}
                    draggable
                    onDragStart={() => (dragIndex.current = i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (dragIndex.current !== null) move(dragIndex.current, i);
                      dragIndex.current = null;
                    }}
                    className={cn(
                      "group relative aspect-[4/3] cursor-move overflow-hidden rounded-lg border-2 bg-slate-100",
                      coverKey === img.key ? "border-amber-400" : "border-transparent",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
                    {coverKey === img.key && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">
                        PORTADA
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent p-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                      <div className="flex gap-1">
                        <button type="button" onClick={() => move(i, i - 1)} className="rounded bg-white/90 p-1" aria-label="Mover a la izquierda">
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => move(i, i + 1)} className="rounded bg-white/90 p-1" aria-label="Mover a la derecha">
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setCoverKey(img.key)}
                          className="rounded bg-white/90 p-1"
                          aria-label="Usar como portada"
                          title="Usar como portada"
                        >
                          <Star className={cn("h-3.5 w-3.5", coverKey === img.key && "fill-amber-400 text-amber-500")} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(img.key)}
                          className="rounded bg-white/90 p-1 text-red-600"
                          aria-label="Quitar foto"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Paso 5 */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images.find((i) => i.key === coverKey)?.url ?? images[0]?.url ?? "/placeholders/sin-foto.svg"}
                alt=""
                className="h-44 w-full rounded-lg object-cover sm:w-64"
              />
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase text-brand-700">
                  {TYPE_LABELS[values.type as keyof typeof TYPE_LABELS]} en{" "}
                  {OPERATION_LABELS[values.operation as keyof typeof OPERATION_LABELS]?.toLowerCase()}
                </p>
                <h3 className="text-xl font-bold text-slate-900">{values.title || "Sin título"}</h3>
                <p className="text-2xl font-bold text-slate-900">{formatCOP(Number(values.price) || 0)}</p>
                <p className="text-sm text-slate-600">
                  {values.neighborhood}, {values.city}
                </p>
                <p className="text-sm text-slate-600">
                  {values.builtArea && `${formatNumber(Number(values.builtArea), 2)} m² · `}
                  {values.bedrooms} hab · {values.bathrooms} baños · {values.parking} parq.
                  {values.stratum && ` · Estrato ${values.stratum}`}
                </p>
              </div>
            </div>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              <ReviewItem ok={images.length > 0} label={`${images.length} foto(s)`} />
              <ReviewItem ok={!!location} label={location ? "Ubicación marcada en el mapa" : "Sin ubicación en el mapa"} />
              <ReviewItem ok={values.amenities.length > 0} label={`${values.amenities.length} amenidad(es)`} />
              <ReviewItem ok={values.description.length >= 30} label="Descripción completa" />
            </ul>
            {initialStatus && initialStatus !== "BORRADOR" && initialStatus !== "PUBLICADA" && (
              <p className="text-xs text-slate-500">
                Estado actual: {initialStatus}. «Guardar como borrador» conserva ese estado; «Publicar» la vuelve a publicar.
              </p>
            )}
          </div>
        )}
      </Card>

      {/* Navegación */}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button type="button" variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || pending}>
          <ArrowLeft className="h-4 w-4" /> Anterior
        </Button>
        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={next}>
            Siguiente <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" variant="outline" onClick={() => submit("BORRADOR")} disabled={pending}>
              {pending ? "Guardando…" : "Guardar como borrador"}
            </Button>
            <Button type="button" onClick={() => submit("PUBLICADA")} disabled={pending}>
              <Check className="h-4 w-4" /> {pending ? "Publicando…" : "Publicar"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ReviewItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className={cn("flex items-center gap-2 rounded-lg px-3 py-2", ok ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800")}>
      {ok ? <Check className="h-4 w-4" /> : <span className="font-bold">!</span>} {label}
    </li>
  );
}
