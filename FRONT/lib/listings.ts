import { z } from "zod";

export const CategorySchema = z.string().min(1);
export type Category = string;

export const ListingSchema = z.object({
  id: z.string(),
  titulo: z.string().min(3),
  descripcion: z.string().min(10),
  categoria: CategorySchema,
  precio: z.number().nonnegative(),
  ubicacion: z.string().min(2),
  imagenes: z.array(z.string().url()).min(1),
  fecha: z.string(),
  estado: z
    .union([z.literal("activo"), z.literal("pendiente")])
    .default("pendiente"),
  usuarioId: z.string().default("public"),
});
export type Listing = z.infer<typeof ListingSchema>;

const STORAGE_KEY = "clasify:listings";
const CATEGORIES_KEY = "clasify:categories";

export function getStoredListings(): Listing[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as unknown;
    const arr = z.array(ListingSchema).safeParse(data);
    return arr.success ? arr.data : [];
  } catch {
    return [];
  }
}

export function saveListing(listing: Listing) {
  const current = getStoredListings();
  const next = [listing, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function updateListing(id: string, partial: Partial<Listing>) {
  const current = getStoredListings();
  const next = current.map((l) => (l.id === id ? { ...l, ...partial } : l));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function deleteListing(id: string) {
  const current = getStoredListings();
  const next = current.filter((l) => l.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function approveListing(id: string) {
  updateListing(id, { estado: "activo" });
}

export function getListingsByUser(userId: string): Listing[] {
  return getStoredListings().filter((l) => l.usuarioId === userId);
}

export function getCategories(): Category[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES;
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw) as unknown;
    const arr = z.array(CategorySchema).safeParse(parsed);
    return arr.success ? arr.data : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function setCategories(next: Category[]) {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(next));
}

export function addCategory(name: Category) {
  const current = getCategories();
  if (!current.includes(name)) setCategories([name, ...current]);
}

export function updateCategory(oldName: Category, newName: Category) {
  const current = getCategories();
  setCategories(current.map((c) => (c === oldName ? newName : c)));
  const listings = getStoredListings().map((l) =>
    l.categoria === oldName ? { ...l, categoria: newName } : l,
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
}

export function deleteCategory(name: Category) {
  const current = getCategories();
  setCategories(current.filter((c) => c !== name));
}

export function seedSampleListings(): Listing[] {
  // Some curated, attractive sample data
  const samples: Listing[] = [
    {
      id: "s1",
      titulo: "iPhone 15 Pro Max 256GB Azul Titanio",
      descripcion:
        "En perfecto estado, con caja y accesorios. Batería 94%. Garantía vigente.",
      categoria: "Tecnología",
      precio: 1299000,
      ubicacion: "Buenos Aires",
      imagenes: [
        "https://images.unsplash.com/photo-1695048133142-a92caa07d75f?q=80&w=1600&auto=format&fit=crop",
      ],
      fecha: new Date().toISOString(),
      estado: "activo",
      usuarioId: "sample",
    },
    {
      id: "s2",
      titulo: "Volkswagen Golf 2018 Highline DSG",
      descripcion:
        "Único dueño, servicios en concesionaria. 68.000 km. Impecable.",
      categoria: "Autos",
      precio: 15500000,
      ubicacion: "Córdoba",
      imagenes: [
        "https://images.unsplash.com/photo-1542282088-fe8426682b8f?q=80&w=1600&auto=format&fit=crop",
      ],
      fecha: new Date().toISOString(),
      estado: "activo",
      usuarioId: "sample",
    },
    {
      id: "s3",
      titulo: "Alquiler 2 ambientes Palermo con amenities",
      descripcion:
        "Luminoso, balcón aterrazado, pileta y gym. Cochera opcional.",
      categoria: "Inmuebles",
      precio: 450000,
      ubicacion: "CABA",
      imagenes: [
        "https://images.unsplash.com/photo-1523217582562-09d0def993a6?q=80&w=1600&auto=format&fit=crop",
      ],
      fecha: new Date().toISOString(),
      estado: "activo",
      usuarioId: "sample",
    },
    {
      id: "s4",
      titulo: "Cama king + colchón viscoelástico",
      descripcion: "Poco uso, súper cómoda. Incluye respaldo tapizado.",
      categoria: "Hogar",
      precio: 380000,
      ubicacion: "Rosario",
      imagenes: [
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=1600&auto=format&fit=crop",
      ],
      fecha: new Date().toISOString(),
      estado: "activo",
      usuarioId: "sample",
    },
  ];
  return samples;
}

const DEFAULT_CATEGORIES: Category[] = [
  "Autos",
  "Inmuebles",
  "Empleo",
  "Servicios",
  "Tecnología",
  "Hogar",
  "Mascotas",
  "Moda",
  "Deportes",
  "Juegos",
];

export { DEFAULT_CATEGORIES };
