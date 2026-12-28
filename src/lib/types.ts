export const categories = [
  "Camisas",
  "Poleras",
  "Pantalones",
  "Shorts",
  "Vestidos",
  "Abrigos",
  "Zapatos",
  "Accesorios",
] as const;
export type Category = (typeof categories)[number];
export type Garment = {
  id: string;
  name: string;
  category: Category;
  color: string;
  formality: "casual" | "versátil" | "elegante";
  audience: "Todos" | "Mujer" | "Hombre";
  available: boolean;
  image?: string;
  image_path?: string;
  user_id?: string;
};
export type Look = {
  id: string;
  title: string;
  explanation: string;
  garmentIds: string[];
  occasion: string;
};
