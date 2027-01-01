import { ChevronRight, Plus } from "lucide-react";
import type { Category } from "../lib/types";
import GarmentArt from "./GarmentArt";
import Wardrobe from "./Wardrobe";

const previewPieces: { name: string; category: Category; color: string }[] = [
  { name: "Camisa de lino", category: "Camisas", color: "#eee9df" },
  { name: "Blazer de lana", category: "Abrigos", color: "#a19483" },
  { name: "Polera esencial", category: "Poleras", color: "#353b40" },
  { name: "Pantalón de vestir", category: "Pantalones", color: "#686b5d" },
  { name: "Vestido satinado", category: "Vestidos", color: "#876e62" },
  { name: "Mocasines de cuero", category: "Zapatos", color: "#74533b" },
];

type Props = {
  onWardrobe: () => void;
  onCategory: (category: Category) => void;
  onUpload: () => void;
  onStylist: (prompt?: string) => void;
  onJoin: () => void;
};

export default function EditorialHome({
  onWardrobe,
  onCategory,
  onUpload,
  onStylist,
  onJoin,
}: Props) {
  const openStylist = () =>
    onStylist("Tengo una cena esta noche y quiero algo elegante.");
  return (
    <div className="product-home">
      <div className="product-ribbon">
        Conoce tu armario digital. Explora la demo con una colección de ejemplo.
        <button onClick={onWardrobe}>
          Probar ahora <ChevronRight size={13} />
        </button>
      </div>
      <section className="product-hero" aria-labelledby="product-title">
        <div className="product-heading">
          <p className="product-kicker">AI Outfit</p>
          <h1 id="product-title">
            Tu estilo.
            <br />
            <span>Más posibilidades.</span>
          </h1>
          <p className="product-subtitle">
            Toda tu ropa. Nuevas combinaciones.
            <br />
            Un espacio hecho para ti.
          </p>
          <div className="product-actions">
            <button className="product-button" onClick={onWardrobe}>
              Explorar mi armario
            </button>
            <button
              className="product-link"
              onClick={() =>
                document
                  .getElementById("concept")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Cómo funciona <ChevronRight size={19} />
            </button>
          </div>
        </div>
        <div
          className="collection-preview"
          aria-label="Vista de demostración de una colección de prendas"
        >
          <div className="preview-window-bar">
            <span className="preview-window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>ai outfit</span>
            <span>Colección de ejemplo</span>
          </div>
          <div className="preview-window-body">
            <aside
              className="preview-sidebar"
              aria-label="Explorar la colección de demostración"
            >
              <span className="preview-brand">ai outfit.</span>
              <button className="preview-selected" onClick={onWardrobe}>
                Mi armario
              </button>
              <button onClick={() => onStylist()}>Mi estilista</button>
              <button onClick={onWardrobe}>Mi colección</button>
              <span className="preview-sidebar-note">
                Un lugar para
                <br />
                todo lo que eres.
              </span>
            </aside>
            <div className="preview-collection">
              <div className="preview-heading">
                <div>
                  <p>Tu colección</p>
                  <h2>Lo que va contigo.</h2>
                </div>
                <button
                  onClick={onUpload}
                  aria-label="Añadir una prenda desde la vista de demostración"
                >
                  <Plus size={18} />
                </button>
              </div>
              <div className="preview-garments">
                {previewPieces.map((piece) => (
                  <button
                    key={piece.name}
                    onClick={() => onCategory(piece.category)}
                  >
                    <span className="preview-piece-art">
                      <GarmentArt
                        category={piece.category}
                        color={piece.color}
                      />
                    </span>
                    <span className="preview-piece-name">{piece.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <p className="product-visual-caption">
          Vista de demostración. Tu colección empieza con tus prendas.
        </p>
      </section>

      <section className="product-stylist" aria-labelledby="stylist-title">
        <div className="product-heading">
          <p className="product-kicker">Tu estilista personal</p>
          <h2 id="stylist-title">
            Un plan.
            <br />
            <span>Tu próximo gran look.</span>
          </h2>
          <p className="product-subtitle">
            Cuéntanos la ocasión.
            <br />
            Empecemos por lo que ya tienes.
          </p>
          <div className="product-actions">
            <button className="product-button" onClick={openStylist}>
              Probar el estilista
            </button>
            <button className="product-link" onClick={openStylist}>
              Descubrir más <ChevronRight size={19} />
            </button>
          </div>
        </div>
        <div className="stylist-product-preview">
          <button className="stylist-preview-prompt" onClick={openStylist}>
            Una cena esta noche. Algo elegante.
            <ChevronRight size={18} />
          </button>
          <div className="stylist-preview-outfit">
            {[previewPieces[0], previewPieces[3], previewPieces[5]].map(
              (piece) => (
                <button
                  key={piece.name}
                  onClick={openStylist}
                  aria-label={`Explorar un conjunto con ${piece.name.toLowerCase()}`}
                >
                  <GarmentArt category={piece.category} color={piece.color} />
                  <span>{piece.name}</span>
                </button>
              ),
            )}
          </div>
          <p>Ejemplo de combinación · Demo disponible sin registro</p>
        </div>
      </section>

      <div className="product-feature-grid">
        <section
          className="product-feature wardrobe-feature"
          aria-labelledby="wardrobe-title"
        >
          <div className="product-feature-heading">
            <p className="product-kicker">Mi armario</p>
            <h2 id="wardrobe-title">
              Todo lo tuyo.
              <br />
              Siempre a mano.
            </h2>
            <p>Abre. Explora. Encuentra esa prenda.</p>
            <button className="product-link" onClick={onWardrobe}>
              Ver mi colección <ChevronRight size={18} />
            </button>
          </div>
          <Wardrobe onCategory={onCategory} />
          <p className="product-feature-caption">
            Ropero ilustrado. Toca una sección para explorar la demo.
          </p>
        </section>
        <section
          className="product-feature photo-feature"
          aria-labelledby="upload-title"
        >
          <div className="product-feature-heading">
            <p className="product-kicker">Tus prendas</p>
            <h2 id="upload-title">
              Una foto.
              <br />
              Ya está dentro.
            </h2>
            <p>Hazle un lugar a tu ropa favorita.</p>
            <button className="product-link" onClick={onUpload}>
              Añadir una prenda <ChevronRight size={18} />
            </button>
          </div>
          <img
            src="/images/details.jpg"
            alt="Prendas de lino y algodón organizadas en perchas de madera"
            loading="lazy"
            width="1600"
            height="1067"
          />
        </section>
      </div>

      <section className="product-how" id="concept" aria-labelledby="how-title">
        <p className="product-kicker">Así de sencillo.</p>
        <h2 id="how-title">
          De tu armario.
          <br />
          <span>A tu próximo plan.</span>
        </h2>
        <div className="product-steps">
          <div>
            <span>01</span>
            <h3>Añade tus prendas.</h3>
            <p>Sube una foto y elige una categoría. Tu colección toma forma.</p>
          </div>
          <div>
            <span>02</span>
            <h3>Cuéntanos el plan.</h3>
            <p>Una cena, un día de trabajo o un fin de semana. Tú decides.</p>
          </div>
          <div>
            <span>03</span>
            <h3>Encuentra tu look.</h3>
            <p>Explora las combinaciones y guarda las que quieras repetir.</p>
          </div>
        </div>
        <button className="product-button" onClick={onJoin}>
          Crear mi espacio
        </button>
        <p className="product-how-note">
          La demo guarda tus prendas en este navegador.
          <br />
          El estilista IA requiere una cuenta y el servicio configurado.
        </p>
      </section>
    </div>
  );
}
