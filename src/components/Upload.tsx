import { useState, type FormEvent } from "react";
import { ImagePlus, ArrowUpRight, LoaderCircle } from "lucide-react";
import { categories, type Garment, type Category } from "../lib/types";
import { prepareImage } from "../lib/storage";
import Modal from "./Modal";
export default function Upload({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (g: Garment) => Promise<void>;
}) {
  const [image, setImage] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [processing, setProcessing] = useState(false);
  async function pick(file?: File) {
    if (!file) return;
    setError("");
    setProcessing(true);
    try {
      setImage(await prepareImage(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProcessing(false);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!image) {
      setError("Añade una fotografía de tu prenda.");
      return;
    }
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await onSave({
        id: crypto.randomUUID(),
        name: String(data.get("name")).trim(),
        category: data.get("category") as Category,
        color: String(data.get("color")),
        formality: data.get("formality") as Garment["formality"],
        audience: data.get("audience") as Garment["audience"],
        available: true,
        image,
      });
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title="Una nueva posibilidad." onClose={onClose}>
      <p className="muted">
        Fotografía tu prenda, dale un nombre y encuentra su lugar.
      </p>
      <form onSubmit={submit} className="upload-form">
        <label
          className={`dropzone ${image ? "has-image" : ""}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void pick(e.dataTransfer.files[0]);
          }}
        >
          {image ? (
            <img src={image} alt="Vista previa de tu prenda" />
          ) : (
            <>
              <ImagePlus size={30} strokeWidth={1} />
              <strong>
                {processing
                  ? "Preparando imagen…"
                  : "Suelta tu fotografía aquí"}
              </strong>
              <span>o haz clic para elegir · JPG, PNG, WebP · hasta 12 MB</span>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Fotografía de la prenda"
            onChange={(e) => void pick(e.target.files?.[0])}
          />
          {image && <span className="replace-photo">Cambiar fotografía</span>}
        </label>
        <label>
          Nombre de la prenda
          <input
            name="name"
            placeholder="Ej. Mi camisa de lino favorita"
            required
            maxLength={80}
          />
        </label>
        <div className="form-row">
          <label>
            Categoría
            <select name="category">
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Estilo
            <select name="formality">
              <option value="versátil">Versátil</option>
              <option value="casual">Casual</option>
              <option value="elegante">Elegante</option>
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>
            Colección
            <select name="audience">
              <option>Todos</option>
              <option>Mujer</option>
              <option>Hombre</option>
            </select>
          </label>
          <label>
            Color principal
            <input type="color" name="color" defaultValue="#c0b39e" />
          </label>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="button dark full" disabled={busy || processing}>
          {busy ? (
            <LoaderCircle className="spin" size={18} />
          ) : (
            <>
              Añadir a mi armario <ArrowUpRight size={17} />
            </>
          )}
        </button>
      </form>
    </Modal>
  );
}
