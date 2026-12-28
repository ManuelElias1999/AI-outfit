import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Heart,
  LayoutGrid,
  LoaderCircle,
  LogOut,
  Plus,
  Search,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  WashingMachine,
  X,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import {
  categories,
  type Category,
  type Garment,
  type Look,
} from "./lib/types";
import { demoLooks } from "./lib/demo";
import {
  cloudAdd,
  localRead,
  localWrite,
  readCloud,
  supabase,
} from "./lib/storage";
import GarmentArt from "./components/GarmentArt";
import Wardrobe from "./components/Wardrobe";
import Upload from "./components/Upload";
import Modal from "./components/Modal";
import Auth from "./components/Auth";

type Page = "home" | "wardrobe" | "stylist" | "saved";
function pageFromHash(): Page {
  const h = window.location.hash.slice(1);
  return ["wardrobe", "stylist", "saved"].includes(h) ? (h as Page) : "home";
}
function GarmentImage({ garment }: { garment: Garment }) {
  return garment.image ? (
    <img className="garment-photo" src={garment.image} alt={garment.name} />
  ) : (
    <GarmentArt category={garment.category} color={garment.color} />
  );
}
export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash),
    [user, setUser] = useState<User | null>(null),
    [garments, setGarments] = useState<Garment[]>([]),
    [looks, setLooks] = useState<Look[]>([]);
  const [loading, setLoading] = useState(true),
    [loadError, setLoadError] = useState(""),
    [auth, setAuth] = useState(false),
    [upload, setUpload] = useState(false),
    [detail, setDetail] = useState<Garment | null>(null),
    [toast, setToast] = useState("");
  const [category, setCategory] = useState<Category | "Todas">("Todas"),
    [query, setQuery] = useState(""),
    [audience, setAudience] = useState("Todos"),
    [view, setView] = useState<"grid" | "closet">("closet");
  const [prompt, setPrompt] = useState(""),
    [results, setResults] = useState<Look[]>([]),
    [generating, setGenerating] = useState(false),
    [source, setSource] = useState<"demo" | "ai">("demo"),
    [stylistError, setStylistError] = useState(""),
    [actionBusy, setActionBusy] = useState(false),
    [confirmDelete, setConfirmDelete] = useState(false);
  const navigate = useCallback((p: Page) => {
    window.location.hash = p === "home" ? "" : p;
    setPage(p);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  useEffect(() => {
    const handler = () => {
      setPage(pageFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    if (!supabase) return;
    let live = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (live) setUser(data.session?.user ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null),
    );
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);
  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    setGarments([]);
    setLooks([]);
    setResults([]);
    try {
      const data = user ? await readCloud() : await localRead();
      setGarments(data.garments);
      setLooks(data.looks);
    } catch (e) {
      setLoadError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [user]);
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    setGarments([]);
    setLooks([]);
    setResults([]);
    void (user ? readCloud() : localRead())
      .then((data) => {
        if (!cancelled) {
          setGarments(data.garments);
          setLooks(data.looks);
        }
      })
      .catch((e) => {
        if (!cancelled) setLoadError((e as Error).message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);
  function selectCategory(c: Category) {
    setCategory(c);
    setView("grid");
    navigate("wardrobe");
  }
  async function addGarment(g: Garment) {
    if (user) g = await cloudAdd(g, user.id);
    const next = [g, ...garments];
    if (!user) await localWrite({ garments: next, looks });
    setGarments(next);
    setToast("Una nueva prenda. Muchas posibilidades.");
    setCategory("Todas");
    setView("grid");
    navigate("wardrobe");
  }
  async function toggleAvailable(g: Garment) {
    setActionBusy(true);
    try {
      const next = garments.map((item) =>
        item.id === g.id ? { ...item, available: !item.available } : item,
      );
      if (user) {
        const { error } = await supabase!
          .from("garments")
          .update({ available: !g.available })
          .eq("id", g.id);
        if (error) throw error;
      } else await localWrite({ garments: next, looks });
      setGarments(next);
      setDetail({ ...g, available: !g.available });
      setToast(
        g.available
          ? "Prenda marcada en lavado."
          : "Prenda disponible otra vez.",
      );
      setResults([]);
    } catch {
      setToast("No pudimos actualizar la prenda. Inténtalo otra vez.");
    } finally {
      setActionBusy(false);
    }
  }
  async function removeGarment(g: Garment) {
    setActionBusy(true);
    try {
      const next = garments.filter((item) => item.id !== g.id);
      if (user) {
        const { error } = await supabase!
          .from("garments")
          .delete()
          .eq("id", g.id);
        if (error) throw error;
        if (g.image_path) {
          const { error: storageError } = await supabase!.storage
            .from("garments")
            .remove([g.image_path]);
          if (storageError)
            setToast(
              "Prenda eliminada; su fotografía no pudo borrarse del almacenamiento.",
            );
        }
      } else await localWrite({ garments: next, looks });
      setGarments(next);
      setDetail(null);
      setConfirmDelete(false);
      setResults([]);
    } catch {
      setToast("No pudimos eliminar la prenda. Inténtalo otra vez.");
    } finally {
      setActionBusy(false);
    }
  }
  async function toggleLook(look: Look) {
    setActionBusy(true);
    try {
      const existing = looks.find((l) => l.id === look.id);
      const next = existing
        ? looks.filter((l) => l.id !== look.id)
        : [look, ...looks];
      if (user) {
        const result = existing
          ? await supabase!.from("looks").delete().eq("id", look.id)
          : await supabase!
              .from("looks")
              .insert({
                id: look.id,
                user_id: user.id,
                title: look.title,
                explanation: look.explanation,
                garment_ids: look.garmentIds,
                occasion: look.occasion,
              });
        if (result.error) throw result.error;
      } else await localWrite({ garments, looks: next });
      setLooks(next);
      setToast(
        existing
          ? "Conjunto retirado de favoritos."
          : "Guardado para tu próximo plan.",
      );
    } catch {
      setToast("No pudimos guardar el cambio. Inténtalo otra vez.");
    } finally {
      setActionBusy(false);
    }
  }
  async function generate(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || generating) return;
    setGenerating(true);
    setStylistError("");
    setResults([]);
    try {
      const available = garments.filter(
        (g) =>
          g.available &&
          (audience === "Todos" ||
            g.audience === "Todos" ||
            g.audience === audience),
      );
      if (!available.length)
        throw new Error(
          "Añade prendas disponibles de esta colección para empezar.",
        );
      if (user) {
        const { data } = await supabase!.auth.getSession();
        const response = await fetch("/api/stylist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.session?.access_token ?? ""}`,
          },
          body: JSON.stringify({ occasion: prompt, audience }),
          signal: AbortSignal.timeout(45000),
        });
        const result = await response
          .json()
          .catch(() => ({
            error:
              "El estilista no está disponible. Prueba desde el despliegue en Vercel.",
          }));
        if (!response.ok)
          throw new Error(
            result.error || "No pudimos crear tus combinaciones.",
          );
        setResults(result.looks);
        setSource("ai");
      } else {
        setResults(demoLooks(available, prompt, Math.floor(Math.random() * 3)));
        setSource("demo");
      }
    } catch (e) {
      setStylistError((e as Error).message);
    } finally {
      setGenerating(false);
    }
  }
  function renderLook(look: Look, index: number) {
    const pieces = look.garmentIds
      .map((id) => garments.find((g) => g.id === id))
      .filter((g): g is Garment => !!g);
    return (
      <article className="look-card" key={look.id}>
        <div className="look-visual">
          <span className="look-number">LOOK 0{index + 1}</span>
          <button
            className={`icon-button heart-button ${looks.some((l) => l.id === look.id) ? "is-saved" : ""}`}
            disabled={actionBusy}
            onClick={() => void toggleLook(look)}
            aria-label={
              looks.some((l) => l.id === look.id)
                ? `Quitar ${look.title} de favoritos`
                : `Guardar ${look.title}`
            }
          >
            <Heart size={18} />
          </button>
          <div className="look-pieces">
            {pieces.map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  setConfirmDelete(false);
                  setDetail(g);
                }}
                title={g.name}
              >
                <GarmentImage garment={g} />
              </button>
            ))}
          </div>
        </div>
        <div className="look-copy">
          <span className="small-label">{look.occasion}</span>
          <h3>{look.title}</h3>
          <p>{look.explanation}</p>
          <div className="look-items">
            {pieces.map((g) => (
              <span key={g.id}>
                {g.name}
                {!g.available ? " · en lavado" : ""}
              </span>
            ))}
          </div>
          {pieces.length < look.garmentIds.length && (
            <p className="fine-print">
              Una prenda de este conjunto ya no está en tu armario.
            </p>
          )}
        </div>
      </article>
    );
  }
  const filtered = garments.filter(
    (g) =>
      (category === "Todas" || g.category === category) &&
      (audience === "Todos" ||
        g.audience === "Todos" ||
        g.audience === audience) &&
      g.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  return (
    <>
      <div className="announcement">
        MENOS «QUÉ ME PONGO». MÁS TÚ.{" "}
        <span>
          Conoce tu nuevo armario <ArrowUpRight size={11} />
        </span>
      </div>
      <header className="site-header">
        <button
          className="wordmark"
          onClick={() => navigate("home")}
          aria-label="AI Outfit, inicio"
        >
          <svg
            width="26"
            height="24"
            viewBox="0 0 32 28"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M13 7a4 4 0 1 1 5 4v4l12 8H2l12-8"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          ai outfit<span className="logo-dot">.</span>
        </button>
        <nav aria-label="Navegación principal">
          <button
            className={page === "home" ? "active" : ""}
            onClick={() => navigate("home")}
          >
            El concepto
          </button>
          <button
            className={page === "wardrobe" ? "active" : ""}
            onClick={() => navigate("wardrobe")}
          >
            Mi armario
          </button>
          <button
            className={page === "stylist" ? "active" : ""}
            onClick={() => navigate("stylist")}
          >
            Tu estilista <span className="ai-mini">AI</span>
          </button>
          <button
            className={page === "saved" ? "active" : ""}
            onClick={() => navigate("saved")}
          >
            Mis looks
          </button>
        </nav>
        <div className="header-account">
          {user ? (
            <button
              className="text-button"
              onClick={() =>
                void supabase!.auth.signOut().then(({ error }) => {
                  if (error) setToast("No pudimos cerrar sesión.");
                  else {
                    setDetail(null);
                    navigate("home");
                  }
                })
              }
            >
              <LogOut size={15} />
              <span>Salir</span>
            </button>
          ) : (
            <button
              className="text-button login-button"
              onClick={() => setAuth(true)}
            >
              Entrar
            </button>
          )}
          <button
            className="button dark header-cta"
            onClick={() => navigate("wardrobe")}
          >
            Mi espacio <ArrowUpRight size={14} />
          </button>
        </div>
      </header>
      <main>
        {page === "home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow">
                  <span className="tiny-line" /> TU ARMARIO. OTRA PERSPECTIVA.
                </div>
                <h1>
                  Tu estilo.
                  <br />
                  En su mejor
                  <br />
                  <em>versión.</em>
                </h1>
                <p>
                  Todo lo que eres. Todo lo que tienes.
                  <br />
                  Una nueva forma de vestirlo.
                </p>
                <button
                  className="button dark hero-cta"
                  onClick={() => navigate("wardrobe")}
                >
                  Redescubre tu armario <ArrowUpRight size={18} />
                </button>
                <button
                  className="hero-secondary"
                  onClick={() =>
                    document
                      .getElementById("concept")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Una mirada al interior <ArrowDown size={14} />
                </button>
                <div className="hero-bottom">
                  <div className="mini-swatches">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>
                    Tu ropa de siempre.
                    <br />
                    <strong>Posibilidades que aún no ves.</strong>
                  </span>
                </div>
              </div>
              <div className="hero-visual">
                <Wardrobe onCategory={selectCategory} />
                <div className="floating-note">
                  <span className="note-icon">
                    <Sparkles size={18} strokeWidth={1.4} />
                  </span>
                  <div>
                    <span className="small-label">TU ESTILISTA PERSONAL</span>
                    <p>El look indicado ya está en tu armario.</p>
                  </div>
                  <ArrowUpRight size={17} />
                </div>
              </div>
              <div className="hero-index">01 / UNA NUEVA FORMA DE VESTIR</div>
            </section>
            <section className="brand-strip">
              <span>MENOS RUIDO.</span>
              <span>MÁS INTENCIÓN.</span>
              <span>SIEMPRE TÚ.</span>
              <span className="strip-right">
                DISEÑADO ALREDEDOR DE TU ESTILO <span>↗</span>
              </span>
            </section>
            <section id="concept" className="concept-section">
              <div className="section-intro">
                <span className="eyebrow">UN ARMARIO, INFINITAS VERSIONES</span>
                <h2>
                  No necesitas más ropa.
                  <br />
                  Necesitas <em>verla diferente.</em>
                </h2>
                <p>
                  Ese blazer que olvidaste. La camisa que nunca combinas.
                  <br />
                  Tu próximo look empieza con lo que ya es tuyo.
                </p>
              </div>
              <div className="feature-grid">
                <article className="feature-card">
                  <div className="feature-art upload-art">
                    <div className="art-photo">
                      <GarmentArt category="Camisas" color="#e3ded2" />
                      <span>
                        <Check size={13} /> En tu armario
                      </span>
                    </div>
                    <div className="art-plus">
                      <Plus size={24} />
                    </div>
                  </div>
                  <span className="small-label">01 — HAZLO TUYO</span>
                  <h3>Una foto. Su lugar.</h3>
                  <p>
                    Sube tus prendas y crea una colección que se parezca a ti.
                    Cada pieza, siempre a mano.
                  </p>
                </article>
                <article className="feature-card">
                  <div className="feature-art collection-art">
                    <GarmentArt category="Abrigos" color="#9b8a71" />
                    <GarmentArt category="Camisas" color="#c7d0d3" />
                    <GarmentArt category="Pantalones" color="#454840" />
                    <span className="art-category">
                      Tu colección, en perspectiva ↗
                    </span>
                  </div>
                  <span className="small-label">02 — ENTRA EN TU MUNDO</span>
                  <h3>Abre. Explora. Redescubre.</h3>
                  <p>
                    Un ropero que puedes recorrer. Camisas, zapatos, tus
                    favoritos: todo tiene su espacio.
                  </p>
                </article>
                <article className="feature-card">
                  <div className="feature-art stylist-art">
                    <Sparkles size={27} strokeWidth={1} />
                    <div className="art-bubble">
                      Una cita esta noche.
                      <br />
                      Algo elegante, pero muy yo.
                    </div>
                    <span className="art-response">
                      <span /> Tenemos algunas ideas para ti.
                    </span>
                  </div>
                  <span className="small-label">03 — DÉJATE INSPIRAR</span>
                  <h3>Un plan. Tu mejor versión.</h3>
                  <p>
                    Cuéntale a tu estilista qué tienes en mente y descubre
                    combinaciones con tu propia ropa.
                  </p>
                </article>
              </div>
            </section>
            <section className="stylist-banner">
              <div className="banner-label">
                <Sparkles size={20} />
                <span>INTELIGENCIA CON BUEN GUSTO</span>
              </div>
              <h2>
                «Tengo una cita.
                <br />
                <em>¿Qué me pongo?»</em>
              </h2>
              <div className="banner-right">
                <p>
                  Una conversación. <br />
                  Nuevas posibilidades. <br />Y un look que se siente tuyo.
                </p>
                <button
                  className="button light"
                  onClick={() => {
                    setPrompt(
                      "Tengo una cita esta noche y quiero algo elegante.",
                    );
                    navigate("stylist");
                  }}
                >
                  Conoce a tu estilista <ArrowUpRight size={17} />
                </button>
              </div>
            </section>
            <section className="closing">
              <span className="eyebrow">
                MENOS COMPRAR POR COMPRAR. MÁS DISFRUTAR LO TUYO.
              </span>
              <h2>
                Un espacio para tu ropa.
                <br />
                <em>Y para ti.</em>
              </h2>
              <button className="button dark" onClick={() => setAuth(true)}>
                Crear mi espacio <ArrowUpRight size={17} />
              </button>
            </section>
          </>
        )}
        {page !== "home" && (
          <div className="workspace">
            <div className="workspace-top">
              <span className="eyebrow">
                {user
                  ? "TU ESPACIO PERSONAL"
                  : "COLECCIÓN DE EJEMPLO · DEMOSTRACIÓN"}
              </span>
              <span className="workspace-meta">
                {user
                  ? "TU COLECCIÓN PRIVADA"
                  : "Guardado solo en este navegador"}
              </span>
            </div>
            <div className="workspace-heading">
              <div>
                <h1>
                  {page === "wardrobe" ? (
                    <>
                      Tu armario.
                      <br className="mobile-break" /> <em>Redescubierto.</em>
                    </>
                  ) : page === "stylist" ? (
                    <>
                      Un plan. <em>Tu mejor look.</em>
                    </>
                  ) : (
                    <>
                      Muy tú. <em>Muy guardados.</em>
                    </>
                  )}
                </h1>
                <p>
                  {page === "wardrobe"
                    ? "Cada pieza tiene una historia. Encuentra tu próxima combinación."
                    : page === "stylist"
                      ? "Cuéntame la ocasión. Empecemos por lo que ya tienes."
                      : "Esas combinaciones que quieres volver a vestir."}
                </p>
              </div>
              {page === "wardrobe" && (
                <button
                  className="button dark"
                  disabled={loading || !!loadError}
                  onClick={() => setUpload(true)}
                >
                  <Plus size={17} /> Añadir prenda
                </button>
              )}
            </div>
            {loadError ? (
              <div className="empty-state">
                <Shirt size={34} strokeWidth={1} />
                <h2>No pudimos abrir tu armario.</h2>
                <p>{loadError}</p>
                <button className="button dark" onClick={() => void load()}>
                  Intentar de nuevo <ArrowRight size={16} />
                </button>
              </div>
            ) : loading ? (
              <div className="empty-state" role="status">
                <LoaderCircle className="spin" />
                Abriendo tu armario…
              </div>
            ) : (
              <>
                {page === "wardrobe" && (
                  <>
                    <div className="wardrobe-toolbar">
                      <div className="segmented">
                        <button
                          className={view === "closet" ? "selected" : ""}
                          onClick={() => setView("closet")}
                        >
                          <Shirt size={15} /> Mi ropero
                        </button>
                        <button
                          className={view === "grid" ? "selected" : ""}
                          onClick={() => setView("grid")}
                        >
                          <LayoutGrid size={15} /> Todas las prendas
                        </button>
                      </div>
                      <span className="small-label">
                        {garments.length} PRENDAS ·{" "}
                        {garments.filter((g) => g.available).length} DISPONIBLES
                      </span>
                    </div>
                    {view === "closet" ? (
                      <div className="closet-explorer">
                        <div className="closet-text">
                          <span className="eyebrow">
                            BIENVENIDO AL INTERIOR
                          </span>
                          <h2>
                            Todo lo tuyo.
                            <br />
                            <em>A tu alcance.</em>
                          </h2>
                          <p>
                            Elige una sección del ropero o explora tu colección
                            completa.
                          </p>
                          <div className="closet-category-list">
                            {categories.map((c) => (
                              <button key={c} onClick={() => selectCategory(c)}>
                                {c}
                                <span>
                                  {garments
                                    .filter((g) => g.category === c)
                                    .length.toString()
                                    .padStart(2, "0")}{" "}
                                  <ArrowUpRight size={14} />
                                </span>
                              </button>
                            ))}
                          </div>
                          <p className="fine-print">
                            Ropero ilustrativo. Toca una sección para ver tus
                            prendas reales.
                          </p>
                        </div>
                        <Wardrobe compact onCategory={selectCategory} />
                      </div>
                    ) : (
                      <>
                        <div className="collection-filters">
                          <div
                            className="category-tabs"
                            aria-label="Categorías"
                          >
                            {(["Todas", ...categories] as const).map((c) => (
                              <button
                                key={c}
                                aria-pressed={category === c}
                                className={category === c ? "selected" : ""}
                                onClick={() => setCategory(c)}
                              >
                                {c}
                              </button>
                            ))}
                          </div>
                          <div className="filter-row">
                            <label className="search-box">
                              <Search size={16} />
                              <input
                                aria-label="Buscar prendas"
                                placeholder="Encuentra esa prenda…"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                              />
                              {query && (
                                <button
                                  onClick={() => setQuery("")}
                                  aria-label="Limpiar búsqueda"
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </label>
                            <label className="collection-select">
                              <SlidersHorizontal size={15} />
                              <select
                                aria-label="Colección"
                                value={audience}
                                onChange={(e) => setAudience(e.target.value)}
                              >
                                <option value="Todos">
                                  Todas las colecciones
                                </option>
                                <option>Mujer</option>
                                <option>Hombre</option>
                              </select>
                            </label>
                            <span className="small-label">
                              {filtered.length} PIEZAS
                            </span>
                          </div>
                        </div>
                        {filtered.length ? (
                          <div className="garment-grid">
                            {filtered.map((g, i) => (
                              <button
                                className="garment-card"
                                key={g.id}
                                onClick={() => {
                                  setDetail(g);
                                  setConfirmDelete(false);
                                }}
                              >
                                <div
                                  className={`garment-visual ${!g.available ? "unavailable" : ""}`}
                                >
                                  <span className="garment-index">
                                    {String(i + 1).padStart(2, "0")}
                                  </span>
                                  <GarmentImage garment={g} />
                                  <span className="garment-expand">
                                    <ArrowUpRight size={18} />
                                  </span>
                                  {!g.available && (
                                    <span className="laundry-badge">
                                      <WashingMachine size={12} /> En lavado
                                    </span>
                                  )}
                                </div>
                                <div className="garment-info">
                                  <span className="small-label">
                                    {g.category} · {g.formality}
                                  </span>
                                  <h3>{g.name}</h3>
                                  <span
                                    className="color-dot"
                                    style={{ background: g.color }}
                                  />
                                </div>
                              </button>
                            ))}
                            <button
                              className="add-garment-card"
                              onClick={() => setUpload(true)}
                            >
                              <Plus size={26} strokeWidth={1} />
                              <span>La próxima posibilidad</span>
                              <small>Añadir una prenda</small>
                            </button>
                          </div>
                        ) : (
                          <div className="empty-state">
                            <Shirt size={36} strokeWidth={1} />
                            <h2>Aquí empieza algo nuevo.</h2>
                            <p>
                              {query
                                ? "No encontramos prendas con esa búsqueda."
                                : "Todavía no hay prendas en esta selección."}
                            </p>
                            <button
                              className="button dark"
                              onClick={() => setUpload(true)}
                            >
                              Añadir una prenda <Plus size={16} />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
                {page === "stylist" && (
                  <>
                    <div className="stylist-workspace">
                      <aside className="stylist-profile">
                        <div className="stylist-orb">
                          <Sparkles size={34} strokeWidth={1} />
                        </div>
                        <span className="eyebrow">TU ESTILISTA PERSONAL</span>
                        <h2>
                          Buen gusto.
                          <br />
                          <em>En confianza.</em>
                        </h2>
                        <p>
                          No se trata de seguir tendencias.
                          <br />
                          Se trata de encontrar lo que va contigo.
                        </p>
                        <div className="stylist-inventory">
                          <Shirt size={18} />
                          <span>
                            <strong>
                              {garments.filter((g) => g.available).length}{" "}
                              prendas disponibles
                            </strong>
                            <br />
                            Un armario de posibilidades.
                          </span>
                        </div>
                        <span className="mode-label">
                          <span />
                          {user
                      ? "Estilista IA · tu colección privada"
                            : "Demo · combinaciones por reglas"}
                        </span>
                      </aside>
                      <div className="stylist-conversation">
                        <div className="stylist-greeting">
                          <span className="small-label">EMPECEMOS POR TI</span>
                          <h3>¿Qué plan tienes en mente?</h3>
                          <p>
                            La ocasión, el clima, cómo quieres sentirte.
                            <br />
                            Tú pones el plan. Nosotros, las ideas.
                          </p>
                        </div>
                        <div className="suggestion-prompts">
                          {[
                            "Una cita elegante esta noche",
                            "Algo casual para el fin de semana",
                            "Una reunión de trabajo y hace frío",
                          ].map((p) => (
                            <button key={p} onClick={() => setPrompt(p)}>
                              {p}
                              <ArrowUpRight size={13} />
                            </button>
                          ))}
                        </div>
                        <form
                          onSubmit={(e) => void generate(e)}
                          className="stylist-form"
                        >
                          <label htmlFor="occasion" className="sr-only">
                            Describe tu ocasión
                          </label>
                          <textarea
                            id="occasion"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Tengo una cena esta noche y quiero algo elegante…"
                            maxLength={1000}
                            rows={3}
                            required
                          />
                          <div className="composer-bottom">
                            <label>
                              <span className="sr-only">
                                Colección para el conjunto
                              </span>
                              <select
                                value={audience}
                                onChange={(e) => setAudience(e.target.value)}
                              >
                                <option value="Todos">Toda mi colección</option>
                                <option>Mujer</option>
                                <option>Hombre</option>
                              </select>
                            </label>
                            <button
                              className="button dark"
                              disabled={generating || !prompt.trim()}
                            >
                              {generating ? (
                                <>
                                  <LoaderCircle size={16} className="spin" />
                                  Buscando tu look…
                                </>
                              ) : (
                                <>
                                  Encontrar mi look <Sparkles size={15} />
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                        {stylistError && (
                          <p role="alert" className="form-error">
                            {stylistError}
                          </p>
                        )}
                        <p className="fine-print">
                          {user
                            ? "Solo se usan las prendas disponibles de tu cuenta."
                            : "Demostración sin IA: las combinaciones usan categoría, formalidad y disponibilidad. Para el estilista IA, conecta una cuenta y el servicio."}
                        </p>
                      </div>
                    </div>
                    {results.length > 0 && (
                      <section className="results-section" aria-live="polite">
                        <div className="results-heading">
                          <div>
                            <span className="eyebrow">
                              {source === "ai"
                                ? "UNA SELECCIÓN DE TU ESTILISTA"
                                : "UNA SELECCIÓN DE DEMOSTRACIÓN"}
                            </span>
                            <h2>
                              Las posibilidades <em>son tuyas.</em>
                            </h2>
                          </div>
                          <span className="small-label">SOLO CON TU ROPA</span>
                        </div>
                        <div className="looks-grid">
                          {results.map(renderLook)}
                        </div>
                      </section>
                    )}
                  </>
                )}
                {page === "saved" &&
                  (looks.length ? (
                    <div className="looks-grid saved-grid">
                      {looks.map(renderLook)}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <Heart size={38} strokeWidth={1} />
                      <h2>Hay looks que se quedan.</h2>
                      <p>
                        Guarda las combinaciones que te gusten tocando el
                        corazón.
                      </p>
                      <button
                        className="button dark"
                        onClick={() => navigate("stylist")}
                      >
                        Encontrar mi primer look <ArrowUpRight size={16} />
                      </button>
                    </div>
                  ))}
              </>
            )}
          </div>
        )}
      </main>
      <footer>
        <button className="wordmark" onClick={() => navigate("home")}>
          ai outfit.
        </button>
        <span>Tu ropa. Tu estilo. Tu historia.</span>
        <span className="footer-credit">DISEÑADO PARA REDESCUBRIR.</span>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="icon-button"
          aria-label="Volver arriba"
        >
          <ArrowUpRight size={19} />
        </button>
      </footer>
      {auth && (
        <Auth
          onClose={() => setAuth(false)}
          onDemo={() => {
            setAuth(false);
            navigate("wardrobe");
          }}
        />
      )}
      {upload && (
        <Upload onClose={() => setUpload(false)} onSave={addGarment} />
      )}
      {detail && (
        <Modal
          title={detail.name}
          onClose={() => {
            setDetail(null);
            setConfirmDelete(false);
          }}
        >
          <div className="detail-visual">
            <GarmentImage garment={detail} />
          </div>
          <div className="detail-meta">
            <span>{detail.category}</span>
            <span>{detail.formality}</span>
            <span>
              {detail.audience === "Todos" ? "Sin género" : detail.audience}
            </span>
          </div>
          <button
            className="button outlined full"
            disabled={actionBusy}
            onClick={() => void toggleAvailable(detail)}
          >
            <WashingMachine size={17} />
            {detail.available ? "Marcar en lavado" : "Marcar como disponible"}
          </button>
          {confirmDelete ? (
            <div className="delete-confirm">
              <p>
                ¿Eliminar esta prenda de tu armario? Esta acción no se puede
                deshacer.
              </p>
              <button
                className="text-button danger"
                disabled={actionBusy}
                onClick={() => void removeGarment(detail)}
              >
                Sí, eliminar
              </button>
              <button
                className="text-button"
                onClick={() => setConfirmDelete(false)}
              >
                Conservar
              </button>
            </div>
          ) : (
            <button
              className="text-button delete-link"
              onClick={() => setConfirmDelete(true)}
            >
              Eliminar prenda
            </button>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
          <button onClick={() => setToast("")} aria-label="Cerrar aviso">
            <X size={15} />
          </button>
        </div>
      )}
    </>
  );
}
