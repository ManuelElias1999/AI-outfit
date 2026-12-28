import { useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle, Mail } from "lucide-react";
import { supabase } from "../lib/storage";
import Modal from "./Modal";
export default function Auth({
  onClose,
  onDemo,
}: {
  onClose: () => void;
  onDemo: () => void;
}) {
  const [register, setRegister] = useState(true),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const credentials = {
        email: String(d.get("email")),
        password: String(d.get("password")),
      };
      const result = register
        ? await supabase.auth.signUp({
            ...credentials,
            options: {
              emailRedirectTo: window.location.origin,
              data: { name: String(d.get("name")) },
            },
          })
        : await supabase.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      if (result.data.session) onClose();
      else
        setMessage(
          "Revisa tu correo y confirma tu cuenta para abrir tu armario.",
        );
    } catch {
      setError(
        "No pudimos continuar. Comprueba tus datos, la confirmación de correo e inténtalo de nuevo.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={register ? "Tu estilo empieza aquí." : "Qué bueno verte de nuevo."}
      onClose={onClose}
    >
      <p className="muted">
        Un espacio para tu ropa. Y para todas tus versiones.
      </p>
      {supabase ? (
        <form className="auth-form" onSubmit={submit}>
          {register && (
            <label>
              Tu nombre
              <input
                name="name"
                autoComplete="given-name"
                required
                maxLength={60}
                placeholder="¿Cómo te llamas?"
              />
            </label>
          )}
          <label>
            Correo electrónico
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="tu@correo.com"
            />
          </label>
          <label>
            Contraseña
            <input
              name="password"
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              minLength={8}
              required
              placeholder="Al menos 8 caracteres"
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="form-success" role="status">
              <Mail size={18} />
              {message}
            </p>
          )}
          <button className="button dark full" disabled={busy}>
            {busy ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <>
                {register ? "Crear mi cuenta" : "Entrar"}
                <ArrowUpRight size={18} />
              </>
            )}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setRegister(!register);
              setError("");
              setMessage("");
            }}
          >
            {register ? "Ya tengo una cuenta" : "Crear una cuenta nueva"}
          </button>
        </form>
      ) : (
        <div className="demo-invitation">
          <span className="small-label">PRIMERA EDICIÓN · DEMOSTRACIÓN</span>
          <p>
            Explora la experiencia con una colección de ejemplo o sube tus
            prendas. En esta versión se guardan solo en este navegador.
          </p>
          <button className="button dark full" onClick={onDemo}>
            Explorar mi armario <ArrowUpRight size={18} />
          </button>
          <p className="fine-print">
            El registro y la sincronización entre dispositivos estarán
            disponibles al conectar las cuentas.
          </p>
        </div>
      )}
    </Modal>
  );
}
