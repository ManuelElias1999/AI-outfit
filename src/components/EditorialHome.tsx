import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Category } from "../lib/types";
import Wardrobe from "./Wardrobe";

const images = {
  cover: "/images/editorial.jpg",
  collection: "/images/details.jpg",
};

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
  return (
    <div className="editorial-home">
      <section className="editorial-hero" aria-labelledby="cover-title">
        <div className="cover-copy">
          <div className="edition-label">
            <span>EL ARMARIO PERSONAL</span>
            <span>VOL. 01</span>
          </div>
          <h1 id="cover-title">
            Tu estilo.
            <br />
            Otra
            <br />
            <em>mirada.</em>
          </h1>
          <div className="cover-description">
            <span className="editorial-asterisk" aria-hidden="true">
              ✳
            </span>
            <p>
              La ropa ya es tuya.
              <br />
              Las posibilidades, también.
            </p>
          </div>
          <button className="editorial-cta" onClick={onWardrobe}>
            Redescubre tu armario <ArrowUpRight size={20} strokeWidth={1.3} />
          </button>
          <button
            className="cover-scroll"
            onClick={() =>
              document
                .getElementById("concept")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            UNA NUEVA FORMA DE VESTIR <ArrowDown size={15} strokeWidth={1.3} />
          </button>
        </div>
        <figure className="cover-image">
          <img
            src={images.cover}
            alt="Abrigo azul, pañuelo y bolso rosa: una combinación con carácter en las calles de Milán"
            fetchPriority="high"
            width="1600"
            height="2400"
          />
          <figcaption>
            <span>EL ESTILO SE LLEVA PUESTO.</span>
            <span>FIG. 01</span>
          </figcaption>
          <span className="image-side-note" aria-hidden="true">
            UNA COLECCIÓN. MUCHAS VERSIONES DE TI.
          </span>
        </figure>
      </section>

      <section
        className="editorial-intro"
        id="concept"
        aria-labelledby="intro-title"
      >
        <div className="section-folio">
          <span>01 / EL CONCEPTO</span>
          <span>MENOS, PERO MEJOR.</span>
        </div>
        <div className="intro-layout">
          <p className="intro-aside">
            Una buena prenda
            <br />
            no tiene una sola vida.
          </p>
          <div className="intro-statement">
            <h2 id="intro-title">
              A veces, estrenar
              <br />
              es <em>volver a mirar.</em>
            </h2>
            <p>
              La camisa del fondo. Ese abrigo que adoras. Aquí reúnes lo que
              tienes, encuentras nuevas combinaciones y guardas las que quieres
              repetir.
            </p>
          </div>
        </div>
      </section>

      <section className="collection-story" aria-labelledby="collection-title">
        <figure className="collection-image">
          <img
            src={images.collection}
            alt="Una colección de prendas de lino y algodón en perchas de madera"
            loading="lazy"
            width="1500"
            height="1000"
          />
          <figcaption>
            <span>LAS PIEZAS QUE TE ACOMPAÑAN.</span>
            <span>FIG. 02</span>
          </figcaption>
        </figure>
        <div className="collection-copy">
          <span className="editorial-label">TU ROPA, BIEN ACOMPAÑADA</span>
          <h2 id="collection-title">
            Un poco
            <br />
            de orden.
            <br />
            <em>Mucho de ti.</em>
          </h2>
          <div className="editorial-steps">
            <button onClick={onUpload}>
              <span className="step-index">01</span>
              <span>
                <strong>Hazle un lugar.</strong>
                <small>Una foto, un nombre. Tu prenda ya está dentro.</small>
              </span>
              <ArrowUpRight size={18} strokeWidth={1.2} />
            </button>
            <button onClick={onWardrobe}>
              <span className="step-index">02</span>
              <span>
                <strong>Encuentra lo tuyo.</strong>
                <small>Camisas, abrigos, favoritos. Todo a mano.</small>
              </span>
              <ArrowUpRight size={18} strokeWidth={1.2} />
            </button>
            <button onClick={() => onStylist()}>
              <span className="step-index">03</span>
              <span>
                <strong>Combínalo de nuevo.</strong>
                <small>Cuéntanos el plan. Empecemos por tu armario.</small>
              </span>
              <ArrowUpRight size={18} strokeWidth={1.2} />
            </button>
          </div>
        </div>
      </section>

      <section className="wardrobe-editorial" aria-labelledby="wardrobe-title">
        <div className="section-folio">
          <span>02 / PUERTAS ADENTRO</span>
          <span>UN ARMARIO QUE PUEDES RECORRER.</span>
        </div>
        <div className="wardrobe-editorial-layout">
          <div className="wardrobe-editorial-copy">
            <h2 id="wardrobe-title">
              Adelante.
              <br />
              <em>Es tuyo.</em>
            </h2>
            <p>
              Abre las puertas y elige una sección. Las prendas de la demo te
              esperan al otro lado.
            </p>
            <button className="editorial-text-link" onClick={onWardrobe}>
              Ver toda la colección <ArrowRight size={18} strokeWidth={1.2} />
            </button>
            <span className="wardrobe-footnote">
              ROPERO ILUSTRADO / COLECCIÓN DE DEMOSTRACIÓN
            </span>
          </div>
          <Wardrobe onCategory={onCategory} />
        </div>
      </section>

      <section className="styling-editorial" aria-labelledby="styling-title">
        <div className="styling-top">
          <span>03 / EL ESTILISTA</span>
          <span>BUENAS COMBINACIONES. MEJORES PLANES.</span>
        </div>
        <div className="styling-layout">
          <h2 id="styling-title">
            ¿Y si te
            <br />
            lo pones <em>así?</em>
          </h2>
          <div className="styling-details">
            <p>
              Una cena improvisada.
              <br />
              El lunes en la oficina.
              <br />
              Un sábado sin reloj.
            </p>
            <p className="styling-description">
              Dale una ocasión a tu ropa. Tu estilista te ayuda a encontrar el
              conjunto.
            </p>
            <button
              className="editorial-cta pale"
              onClick={() =>
                onStylist("Tengo una cena esta noche y quiero algo elegante.")
              }
            >
              Conoce a tu estilista <ArrowUpRight size={20} strokeWidth={1.3} />
            </button>
            <span className="styling-demo-note">
              DEMO DISPONIBLE PARA EXPLORAR
            </span>
          </div>
        </div>
        <span className="styling-watermark" aria-hidden="true">
          a.
        </span>
      </section>

      <section className="editorial-closing">
        <span className="editorial-label">
          LA PRÓXIMA EDICIÓN EMPIEZA CONTIGO.
        </span>
        <h2>
          Vuelve a lo <em>tuyo.</em>
        </h2>
        <button className="editorial-text-link" onClick={onJoin}>
          Crear mi espacio <ArrowUpRight size={22} strokeWidth={1.3} />
        </button>
      </section>
    </div>
  );
}
