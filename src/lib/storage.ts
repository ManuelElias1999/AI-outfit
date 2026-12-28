import { createClient } from "@supabase/supabase-js";
import type { Garment, Look } from "./types";
import { demoGarments } from "./demo";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key) : null;
type LocalData = { garments: Garment[]; looks: Look[] };
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("ai-outfit", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("wardrobe");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        new Error("El almacenamiento de este navegador no está disponible."),
      );
  });
}
export async function localRead(): Promise<LocalData> {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const req = db
        .transaction("wardrobe")
        .objectStore("wardrobe")
        .get("demo");
      req.onsuccess = () =>
        resolve(req.result ?? { garments: demoGarments, looks: [] });
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}
export async function localWrite(data: LocalData) {
  const db = await database();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("wardrobe", "readwrite");
      tx.objectStore("wardrobe").put(data, "demo");
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(
          new Error(
            "No se pudo guardar. Revisa el espacio disponible en tu navegador.",
          ),
        );
    });
  } finally {
    db.close();
  }
}
export async function readCloud(): Promise<LocalData> {
  if (!supabase) throw new Error("La conexión no está configurada.");
  const [g, l] = await Promise.all([
    supabase
      .from("garments")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("looks")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);
  if (g.error || l.error)
    throw new Error("No pudimos cargar tu armario. Inténtalo de nuevo.");
  const garments: Garment[] = await Promise.all(
    (g.data ?? []).map(async (row) => {
      const { data, error } = await supabase!.storage
        .from("garments")
        .createSignedUrl(row.image_path, 3600);
      if (error) throw new Error("No pudimos cargar una de las fotografías.");
      return { ...row, image: data.signedUrl } as Garment;
    }),
  );
  return {
    garments,
    looks: (l.data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      explanation: row.explanation,
      garmentIds: row.garment_ids,
      occasion: row.occasion,
    })),
  };
}
export async function cloudAdd(
  garment: Garment,
  userId: string,
): Promise<Garment> {
  const path = `${userId}/${garment.id}.jpg`;
  const blob = await (await fetch(garment.image!)).blob();
  const upload = await supabase!.storage
    .from("garments")
    .upload(path, blob, { contentType: "image/jpeg" });
  if (upload.error) throw new Error("No se pudo subir la fotografía.");
  const { image: _, ...metadata } = garment;
  const { error } = await supabase!
    .from("garments")
    .insert({ ...metadata, image_path: path, user_id: userId });
  if (error) {
    await supabase!.storage.from("garments").remove([path]);
    throw new Error("No se pudo guardar la prenda.");
  }
  const { data, error: signError } = await supabase!.storage
    .from("garments")
    .createSignedUrl(path, 3600);
  if (signError)
    throw new Error(
      "La prenda se guardó, pero no pudimos cargar su foto. Recarga el armario.",
    );
  return {
    ...garment,
    image_path: path,
    image: data!.signedUrl,
    user_id: userId,
  };
}
export async function prepareImage(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Elige una imagen JPG, PNG o WebP.");
  if (file.size > 12 * 1024 * 1024)
    throw new Error("La imagen debe pesar menos de 12 MB.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(
      "No pudimos leer esa imagen. Prueba con otra fotografía JPG, PNG o WebP.",
    );
  });
  try {
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#f7f5f1";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    bitmap.close();
  }
}
