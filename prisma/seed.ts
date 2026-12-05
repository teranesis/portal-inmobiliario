/**
 * Datos de prueba.
 *   npm run seed         -> carga datos solo si la base está vacía
 *   npm run seed:reset   -> BORRA todo y vuelve a cargar los datos de prueba
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const reset = process.argv.includes("--reset");

// Generador pseudoaleatorio determinístico (mismos datos en cada ejecución)
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => Math.floor(min + rand() * (max - min + 1));
const round = (n: number, to: number) => Math.round(n / to) * to;

const AMENITIES = [
  "Piscina", "Gimnasio", "Ascensor", "Balcón", "Terraza", "Vigilancia 24h", "Zona BBQ",
  "Parque infantil", "Salón comunal", "Chimenea", "Cuarto útil", "Jardín", "Aire acondicionado", "Planta eléctrica",
];

const NEIGHBORHOODS: Record<string, { name: string; lat: number; lng: number; stratum: number }[]> = {
  Bogotá: [
    { name: "Chicó Norte", lat: 4.6767, lng: -74.0483, stratum: 6 },
    { name: "Chapinero Alto", lat: 4.6486, lng: -74.0577, stratum: 5 },
    { name: "Cedritos", lat: 4.7247, lng: -74.0397, stratum: 4 },
    { name: "Usaquén", lat: 4.6952, lng: -74.0307, stratum: 5 },
    { name: "Modelia", lat: 4.6694, lng: -74.1189, stratum: 4 },
    { name: "Teusaquillo", lat: 4.6356, lng: -74.0747, stratum: 4 },
  ],
  Medellín: [
    { name: "El Poblado", lat: 6.2087, lng: -75.5677, stratum: 6 },
    { name: "Laureles", lat: 6.2447, lng: -75.5973, stratum: 5 },
    { name: "Envigado", lat: 6.1719, lng: -75.5862, stratum: 4 },
    { name: "Belén", lat: 6.2311, lng: -75.6046, stratum: 4 },
  ],
  Cali: [
    { name: "Ciudad Jardín", lat: 3.3631, lng: -76.5326, stratum: 6 },
    { name: "San Fernando", lat: 3.4322, lng: -76.5432, stratum: 4 },
    { name: "Granada", lat: 3.4617, lng: -76.5348, stratum: 5 },
  ],
  Barranquilla: [
    { name: "Alto Prado", lat: 11.0024, lng: -74.8105, stratum: 6 },
    { name: "Riomar", lat: 11.0198, lng: -74.8256, stratum: 6 },
    { name: "El Prado", lat: 10.9934, lng: -74.7966, stratum: 5 },
  ],
  Cartagena: [
    { name: "Bocagrande", lat: 10.3997, lng: -75.5554, stratum: 6 },
    { name: "Manga", lat: 10.4136, lng: -75.5361, stratum: 4 },
    { name: "Crespo", lat: 10.4447, lng: -75.5153, stratum: 4 },
  ],
};

const TYPES = ["APARTAMENTO", "APARTAMENTO", "APARTAMENTO", "CASA", "CASA", "OFICINA", "LOCAL", "BODEGA", "LOTE", "FINCA"] as const;

const TITLES: Record<string, string[]> = {
  APARTAMENTO: ["Apartamento con balcón y gran iluminación", "Moderno apartamento con vista panorámica", "Apartamento remodelado cerca a centros comerciales", "Apartamento familiar en conjunto cerrado"],
  CASA: ["Casa amplia con jardín y patio", "Casa en conjunto con zonas verdes", "Hermosa casa de dos niveles"],
  OFICINA: ["Oficina en edificio corporativo", "Oficina lista para operar con salas de juntas"],
  LOCAL: ["Local comercial sobre avenida principal", "Local esquinero con alto flujo peatonal"],
  BODEGA: ["Bodega con altura libre y muelle de carga", "Bodega industrial con oficinas"],
  LOTE: ["Lote para proyecto residencial", "Lote esquinero con excelente ubicación"],
  FINCA: ["Finca de recreo con piscina y vista", "Finca productiva con casa principal"],
};

function priceFor(type: string, operation: string, area: number, stratum: number) {
  const m2Sale: Record<string, number> = {
    APARTAMENTO: 4_500_000, CASA: 4_000_000, OFICINA: 6_000_000, LOCAL: 7_000_000, BODEGA: 2_800_000, LOTE: 1_200_000, FINCA: 350_000,
  };
  const factor = 0.6 + stratum * 0.12;
  const sale = area * m2Sale[type] * factor;
  return operation === "VENTA" ? round(sale, 5_000_000) : round(sale * 0.005, 50_000);
}

async function main() {
  const existing = await prisma.user.count();
  if (existing > 0 && !reset) {
    console.log("⚠️  La base de datos ya tiene datos. No se cargó nada.");
    console.log("   Si quieres BORRAR todo y recargar los datos de prueba usa: npm run seed:reset");
    return;
  }

  if (reset) {
    console.log("🗑️  Borrando datos existentes…");
    await prisma.lead.deleteMany();
    await prisma.propertyImage.deleteMany();
    await prisma.property.deleteMany();
    await prisma.user.deleteMany();
    await prisma.business.deleteMany();
    await prisma.amenity.deleteMany();
  }

  console.log("🌱 Cargando datos de prueba…");

  for (const name of AMENITIES) await prisma.amenity.create({ data: { name } });

  await prisma.user.create({
    data: {
      name: "Administrador",
      email: "admin@portal.local",
      role: "ADMIN",
      passwordHash: await bcrypt.hash("Admin123*", 10),
    },
  });

  const businessesData = [
    {
      name: "Inmobiliaria Andina",
      whatsapp: "573001112233",
      phone: "601 345 6789",
      email: "contacto@andina.example",
      city: "Bogotá",
      address: "Calle 93 # 14-20",
      description: "Más de 20 años ayudando a familias a encontrar su hogar en Bogotá.",
      userEmail: "andina@portal.local",
    },
    {
      name: "Antioquia Propiedades",
      whatsapp: "573104445566",
      phone: "604 222 3344",
      email: "hola@antioquiaprop.example",
      city: "Medellín",
      address: "Carrera 43A # 1-50",
      description: "Especialistas en vivienda y locales comerciales en el Valle de Aburrá.",
      userEmail: "antioquia@portal.local",
    },
    {
      name: "Costa Caribe Bienes Raíces",
      whatsapp: "573207778899",
      phone: "605 360 1122",
      email: "info@costacaribe.example",
      city: "Barranquilla",
      address: "Carrera 53 # 82-10",
      description: "Inmuebles en Barranquilla, Cartagena y toda la región Caribe.",
      userEmail: "caribe@portal.local",
    },
  ];

  const businesses = [];
  for (const { userEmail, ...b } of businessesData) {
    const business = await prisma.business.create({ data: b });
    await prisma.user.create({
      data: {
        name: `Asesor ${b.name.split(" ")[0]}`,
        email: userEmail,
        role: "NEGOCIO",
        businessId: business.id,
        passwordHash: await bcrypt.hash("Negocio123*", 10),
      },
    });
    businesses.push(business);
  }

  const cities = Object.keys(NEIGHBORHOODS);
  const now = Date.now();

  for (let i = 0; i < 30; i++) {
    const city = cities[i % cities.length];
    const hood = pick(NEIGHBORHOODS[city]);
    const type = pick(TYPES);
    const operation = rand() < 0.65 ? "VENTA" : "ARRIENDO";
    const business =
      city === "Bogotá" || city === "Cali" ? businesses[0] : city === "Medellín" ? businesses[1] : businesses[2];

    const area =
      type === "FINCA" ? between(2000, 20000) : type === "LOTE" ? between(200, 1500) : type === "BODEGA" ? between(300, 2000) : between(45, 260);
    const residential = type === "APARTAMENTO" || type === "CASA" || type === "FINCA";
    const stratum = type === "BODEGA" || type === "LOTE" ? null : hood.stratum;
    const price = priceFor(type, operation, type === "FINCA" ? area / 40 : area, hood.stratum);

    const status = i < 26 ? "PUBLICADA" : i < 28 ? "BORRADOR" : "VENDIDA";
    const createdAt = new Date(now - between(1, 60) * 86400000);

    const property = await prisma.property.create({
      data: {
        code: `TMP-${i}`,
        title: `${pick(TITLES[type])} en ${hood.name}`,
        description:
          `${pick(TITLES[type])} ubicado en ${hood.name}, ${city}. ` +
          "Excelente distribución, buena iluminación natural y acabados de calidad. " +
          "Cerca de transporte público, supermercados, colegios y zonas verdes. " +
          "Ideal para quienes buscan comodidad y valorización. ¡Agenda tu visita!",
        type,
        operation,
        price,
        adminFee: type === "APARTAMENTO" || type === "OFICINA" ? round(area * 4500, 10000) : null,
        builtArea: type === "LOTE" ? null : area,
        privateArea: type === "APARTAMENTO" ? Math.round(area * 0.9) : null,
        bedrooms: residential ? between(1, type === "FINCA" ? 6 : 4) : 0,
        bathrooms: type === "LOTE" ? 0 : between(1, 4),
        parking: type === "LOTE" ? 0 : between(0, 3),
        stratum,
        floor: type === "APARTAMENTO" || type === "OFICINA" ? between(1, 22) : null,
        age: type === "LOTE" ? null : between(0, 30),
        city,
        neighborhood: hood.name,
        address: null,
        latitude: Number((hood.lat + (rand() - 0.5) * 0.012).toFixed(6)),
        longitude: Number((hood.lng + (rand() - 0.5) * 0.012).toFixed(6)),
        status,
        featured: i % 7 === 0,
        businessId: business.id,
        createdAt,
        amenities: {
          connect: Array.from(new Set(Array.from({ length: between(2, 6) }, () => pick(AMENITIES)))).map((name) => ({ name })),
        },
      },
    });

    await prisma.property.update({
      where: { id: property.id },
      data: { code: `MC-${String(property.id).padStart(6, "0")}` },
    });

    const first = i % 6;
    for (let k = 0; k < 3; k++) {
      await prisma.propertyImage.create({
        data: { propertyId: property.id, url: `/placeholders/inmueble-${((first + k) % 6) + 1}.svg`, order: k, isCover: k === 0 },
      });
    }

    // Leads de ejemplo en los últimos 30 días
    if (status === "PUBLICADA") {
      const leads = between(0, 8);
      for (let l = 0; l < leads; l++) {
        const fromForm = rand() < 0.25;
        await prisma.lead.create({
          data: {
            propertyId: property.id,
            businessId: business.id,
            source: fromForm ? "FORMULARIO" : "WHATSAPP",
            name: fromForm ? pick(["Laura Gómez", "Andrés Pérez", "Camila Rojas", "Juan Martínez"]) : null,
            phone: fromForm ? `3${between(100000000, 299999999)}` : null,
            message: fromForm ? "Hola, me interesa este inmueble. ¿Podemos agendar una visita?" : null,
            createdAt: new Date(now - between(0, 29) * 86400000 - between(0, 86399) * 1000),
          },
        });
      }
    }
  }

  console.log("✅ Datos de prueba cargados:");
  console.log("   Admin:    admin@portal.local / Admin123*");
  console.log("   Negocios: andina@portal.local, antioquia@portal.local, caribe@portal.local / Negocio123*");
  console.log("   Cambia estas contraseñas desde 'Mi perfil' si vas a usar el portal con datos reales.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
