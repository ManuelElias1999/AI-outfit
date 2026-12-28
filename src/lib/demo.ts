import type { Garment, Look } from "./types";
export const demoGarments: Garment[] = [
  {
    id: "d1",
    name: "Camisa de lino",
    category: "Camisas",
    color: "#e4dfd2",
    formality: "elegante",
    audience: "Todos",
    available: true,
  },
  {
    id: "d2",
    name: "Camisa Oxford azul",
    category: "Camisas",
    color: "#a7b5be",
    formality: "versátil",
    audience: "Todos",
    available: true,
  },
  {
    id: "d3",
    name: "Polera esencial",
    category: "Poleras",
    color: "#d6d0c4",
    formality: "casual",
    audience: "Todos",
    available: true,
  },
  {
    id: "d4",
    name: "Pantalón de vestir",
    category: "Pantalones",
    color: "#353936",
    formality: "elegante",
    audience: "Todos",
    available: true,
  },
  {
    id: "d5",
    name: "Denim recto",
    category: "Pantalones",
    color: "#6c7e8e",
    formality: "casual",
    audience: "Todos",
    available: true,
  },
  {
    id: "d6",
    name: "Blazer de lana",
    category: "Abrigos",
    color: "#9b8d77",
    formality: "elegante",
    audience: "Todos",
    available: true,
  },
  {
    id: "d7",
    name: "Mocasines de cuero",
    category: "Zapatos",
    color: "#715040",
    formality: "elegante",
    audience: "Todos",
    available: true,
  },
  {
    id: "d8",
    name: "Zapatillas blancas",
    category: "Zapatos",
    color: "#e9e6df",
    formality: "casual",
    audience: "Todos",
    available: true,
  },
  {
    id: "d9",
    name: "Vestido satinado",
    category: "Vestidos",
    color: "#3e463d",
    formality: "elegante",
    audience: "Mujer",
    available: true,
  },
  {
    id: "d10",
    name: "Short de lino",
    category: "Shorts",
    color: "#c4b399",
    formality: "casual",
    audience: "Todos",
    available: true,
  },
  {
    id: "d11",
    name: "Bolso de piel",
    category: "Accesorios",
    color: "#5f4335",
    formality: "versátil",
    audience: "Todos",
    available: true,
  },
  {
    id: "d12",
    name: "Trench clásico",
    category: "Abrigos",
    color: "#c4b79e",
    formality: "versátil",
    audience: "Todos",
    available: true,
  },
];
export function demoLooks(
  garments: Garment[],
  occasion: string,
  iteration = 0,
): Look[] {
  const available = garments.filter((g) => g.available);
  const formal = /elegan|cita|cena|boda|formal|oficina/i.test(occasion);
  const casual = /casual|relajad|paseo|deport|fin de semana/i.test(occasion);
  const cold = /fr[ií]o|invierno|abrigo/i.test(occasion);
  const warm = /calor|verano|playa/i.test(occasion);
  const ranked = [...available].sort(
    (a, b) =>
      Number(b.formality === (formal && !casual ? "elegante" : "casual")) -
      Number(a.formality === (formal && !casual ? "elegante" : "casual")),
  );
  const pick = (cats: string[], index: number) => {
    const list = ranked.filter((g) => cats.includes(g.category));
    return list.length ? list[index % list.length] : undefined;
  };
  return [0, 1, 2]
    .map((n) => {
      const offset = iteration + n;
      const dress = pick(["Vestidos"], offset);
      const top = pick(["Camisas", "Poleras"], offset);
      const bottom = pick(
        warm ? ["Shorts", "Pantalones"] : ["Pantalones", "Shorts"],
        offset,
      );
      const pieces = n === 1 && dress ? [dress] : [top, bottom];
      pieces.push(pick(["Zapatos"], offset));
      if (cold || (formal && !warm)) pieces.push(pick(["Abrigos"], offset));
      if (n === 2) pieces.push(pick(["Accesorios"], offset));
      const ids = pieces.filter((g): g is Garment => !!g).map((g) => g.id);
      return {
        id: crypto.randomUUID(),
        title: [
          "La primera impresión",
          "Con un toque diferente",
          "Tu sello personal",
        ][n],
        explanation: `${formal && !casual ? "Una combinación de líneas limpias para una ocasión especial." : "Una combinación cómoda para un plan relajado."}${cold ? " Incluye una capa extra para el frío." : ""} ${ids.length < 3 ? "Tu armario aún tiene pocas prendas: esta es una combinación parcial." : "Prueba las prendas juntas y ajusta según cómo te sientas."}`,
        garmentIds: ids,
        occasion,
      };
    })
    .filter(
      (look, i, all) =>
        look.garmentIds.length &&
        all.findIndex(
          (l) =>
            [...l.garmentIds].sort().join() ===
            [...look.garmentIds].sort().join(),
        ) === i,
    );
}
