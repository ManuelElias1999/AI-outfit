import { useState } from "react";
import { ArrowUpRight, MoveUpRight } from "lucide-react";
import GarmentArt from "./GarmentArt";
import type { Category } from "../lib/types";
export default function Wardrobe({
  onCategory,
  compact = false,
}: {
  onCategory: (category: Category) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(compact);
  return (
    <div
      className={`wardrobe-scene ${open ? "is-open" : ""} ${compact ? "compact" : ""}`}
    >
      <div className="scene-glow" />
      <div className="wardrobe-caption">
        <span>THE PERSONAL COLLECTION</span>
        <span>EST. YOU</span>
      </div>
      <div className="wardrobe">
        <div className="wardrobe-interior">
          <button
            className="closet-zone shirts-zone"
            tabIndex={open ? 0 : -1}
            onClick={() => onCategory("Camisas")}
            aria-label="Explorar camisas"
          >
            <div className="hanging-rail" />
            <div className="hanging-clothes">
              {["#e7e1d4", "#c7b99c", "#b1bac0", "#f1ede4", "#716e5f"].map(
                (c, i) => (
                  <div
                    className="hanging-piece"
                    style={{ zIndex: 6 - i }}
                    key={c}
                  >
                    <span className="hanger-wire" />
                    <GarmentArt category="Camisas" color={c} />
                  </div>
                ),
              )}
            </div>
            <span className="zone-label">
              Camisas <ArrowUpRight size={13} />
            </span>
          </button>
          <button
            className="closet-zone coats-zone"
            tabIndex={open ? 0 : -1}
            onClick={() => onCategory("Abrigos")}
            aria-label="Explorar abrigos"
          >
            <div className="hanging-rail" />
            <div className="hanging-clothes">
              <div className="hanging-piece">
                <span className="hanger-wire" />
                <GarmentArt category="Abrigos" color="#a29278" />
              </div>
              <div className="hanging-piece">
                <span className="hanger-wire" />
                <GarmentArt category="Vestidos" color="#353d36" />
              </div>
            </div>
            <span className="zone-label">
              Abrigos <ArrowUpRight size={13} />
            </span>
          </button>
          <div className="closet-shelves">
            <button
              className="closet-zone folded-zone"
              tabIndex={open ? 0 : -1}
              onClick={() => onCategory("Poleras")}
              aria-label="Explorar poleras"
            >
              <div className="folded-stack">
                <i />
                <i />
                <i />
              </div>
              <span className="zone-label">
                Poleras <ArrowUpRight size={13} />
              </span>
            </button>
            <button
              className="closet-zone pants-zone"
              tabIndex={open ? 0 : -1}
              onClick={() => onCategory("Pantalones")}
              aria-label="Explorar pantalones"
            >
              <div className="folded-stack denim">
                <i />
                <i />
                <i />
              </div>
              <span className="zone-label">
                Pantalones <ArrowUpRight size={13} />
              </span>
            </button>
            <button
              className="closet-zone bags-zone"
              tabIndex={open ? 0 : -1}
              onClick={() => onCategory("Accesorios")}
              aria-label="Explorar accesorios"
            >
              <GarmentArt category="Accesorios" color="#755342" />
              <span className="zone-label">
                Accesorios <ArrowUpRight size={13} />
              </span>
            </button>
          </div>
          <button
            className="closet-zone shoes-zone"
            tabIndex={open ? 0 : -1}
            onClick={() => onCategory("Zapatos")}
            aria-label="Explorar zapatos"
          >
            <GarmentArt category="Zapatos" color="#6c4d3d" />
            <GarmentArt category="Zapatos" color="#e6e1d8" />
            <span className="zone-label">
              Zapatos <ArrowUpRight size={13} />
            </span>
          </button>
        </div>
        <div className="wardrobe-frame" />
        <div className="wardrobe-door door-left" aria-hidden="true">
          <span />
        </div>
        <div className="wardrobe-door door-right" aria-hidden="true">
          <span />
        </div>
        {!open && (
          <button className="open-wardrobe" onClick={() => setOpen(true)}>
            <span className="open-circle">
              <MoveUpRight size={22} />
            </span>
            <span>Abre tu armario</span>
          </button>
        )}
      </div>
      <div className="wardrobe-plinth" />
      <div className="scene-bottom">
        <span>
          {open
            ? "ELIGE UNA SECCIÓN. REDESCUBRE LO TUYO."
            : "UN MUNDO DE POSIBILIDADES, DENTRO."}
        </span>
        {open && (
          <button
            onClick={() => setOpen(false)}
            aria-label="Cerrar puertas del ropero"
          >
            Cerrar puertas ↙
          </button>
        )}
      </div>
    </div>
  );
}
