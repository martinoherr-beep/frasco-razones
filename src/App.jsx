import React, { useEffect, useMemo, useState } from "react";
import {
  Heart,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  Plus,
  X,
  Database,
  Snowflake,
} from "lucide-react";
import {
  subscribeNotes,
  toggleFavorite,
  addNote,
  seedInitialNotes,
} from "./notesService";

const CATEGORIES = [
  { id: "todas", label: "Todas", color: "#fb7185", bg: "bg-rose-100 text-rose-700" },
  { id: "amor", label: "Por qué te amo", color: "#f43f5e", bg: "bg-rose-100 text-rose-700" },
  { id: "recuerdo", label: "Recuerdos", color: "#f59e0b", bg: "bg-amber-100 text-amber-800" },
  { id: "admiracion", label: "Admiro de ti", color: "#8b5cf6", bg: "bg-violet-100 text-violet-700" },
  //{ id: "chiste", label: "Chistes internos", color: "#10b981", bg: "bg-emerald-100 text-emerald-700" },
  { id: "plan", label: "Planes juntos", color: "#3b82f6", bg: "bg-sky-100 text-sky-700" },
];

// Notas iniciales de ejemplo (edítalas a tu gusto antes de presionar "Cargar iniciales")
const INITIAL_NOTES = [
  { text: "Tu risa cuando algo te hace demasiada gracia es mi sonido favorito.", category: "amor" },
  { text: "Amo la forma en que siempre haces que la casa se sienta un lugar seguro.", category: "admiracion" },
  { text: "Pendiente: una noche de cena rica sin celulares y con nuestra serie.", category: "plan" },
  { text: "Nunca voy a olvidar lo nerviosos y felices que estábamos al principio.", category: "recuerdo" },
  { text: "Gracias por tenerme paciencia incluso cuando me pongo necio.", category: "amor" },
  { text: "Me encanta lo dedicada y fuerte que eres cuando te propones algo.", category: "admiracion" },
  { text: "Ese día que no sabíamos qué cenar y terminamos comiendo algo totalmente distinto.", category: "chiste" },
  { text: "Una escapada de fin de semana solo para nosotros dos.", category: "plan" },
  { text: "Amo cómo me miras cuando ya sabes exactamente qué estoy pensando.", category: "amor" },
  { text: "Eres mi persona favorita para contarle cualquier cosa del día.", category: "recuerdo" },
];

const getCategoryMeta = (id) =>
  CATEGORIES.find((c) => c.id === id) || CATEGORIES[1];

export default function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);
  const [view, setView] = useState("jar"); // "jar" | "favorites"
  const [selectedCategory, setSelectedCategory] = useState("todas");
  const [currentNote, setCurrentNote] = useState(null);
  const [isShaking, setIsShaking] = useState(false);

  // Panel secreto (5 toques en el título)
  const [tapCount, setTapCount] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);
  const [newText, setNewText] = useState("");
  const [newCategory, setNewCategory] = useState("amor");
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeNotes((data) => {
      setNotes(data);
      setLoading(false);
      // Sincroniza la nota abierta si cambia su estado de favorito
      setCurrentNote((prev) =>
        prev ? data.find((n) => n.id === prev.id) || prev : null
      );
    });
    return () => unsubscribe();
  }, []);

  const filteredNotes = useMemo(() => {
    if (selectedCategory === "todas") return notes;
    return notes.filter((n) => n.category === selectedCategory);
  }, [notes, selectedCategory]);

  const favoriteNotes = useMemo(
    () => notes.filter((n) => n.isFavorite),
    [notes]
  );

  const handleDrawNote = () => {
    if (filteredNotes.length === 0 || isShaking) return;
    setIsShaking(true);
    setTimeout(() => {
      let pool = filteredNotes;
      if (currentNote && filteredNotes.length > 1) {
        pool = filteredNotes.filter((n) => n.id !== currentNote.id);
      }
      const random = pool[Math.floor(Math.random() * pool.length)];
      setCurrentNote(random);
      setIsShaking(false);
    }, 500);
  };

  const handleToggleFavorite = async (note) => {
    if (!note) return;
    try {
      await toggleFavorite(note.id, note.isFavorite);
    } catch (err) {
      console.error("Error al actualizar favorita:", err);
    }
  };

  const handleTitleTap = () => {
    const next = tapCount + 1;
    if (next >= 5) {
      setShowAdmin(true);
      setTapCount(0);
    } else {
      setTapCount(next);
      setTimeout(() => setTapCount(0), 2000);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newText.trim()) return;
    setSaving(true);
    setFeedback("");
    try {
      await addNote(newText.trim(), newCategory);
      setNewText("");
      setFeedback("Nota agregada al frasco.");
    } catch (err) {
      console.error(err);
      setFeedback("Error al guardar. Revisa tus reglas de Firestore.");
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setFeedback("");
    try {
      await seedInitialNotes(INITIAL_NOTES);
      setFeedback("¡Notas iniciales cargadas con éxito!");
    } catch (err) {
      console.error(err);
      setFeedback("No se pudieron cargar las notas.");
    } finally {
      setSeeding(false);
    }
  };

  // Pantalla de Bienvenida Navideña
  if (showWelcome) {
    return (
      <div className="relative min-h-[100dvh] overflow-hidden bg-gradient-to-b from-slate-900 via-rose-950 to-slate-950 text-white flex flex-col items-center justify-center px-6 pb-16 text-center">
        {/* Nieve sutil */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-40">
          {[...Array(18)].map((_, i) => (
            <Snowflake
              key={i}
              size={14 + (i % 3) * 6}
              className="absolute animate-pulse text-rose-100"
              style={{
                left: `${(i * 19) % 100}%`,
                top: `${(i * 23) % 100}%`,
                animationDelay: `${i * 0.25}s`,
                animationDuration: `${3 + (i % 4)}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-sm -mt-8">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/20 ring-1 ring-rose-300/40">
            <Sparkles className="text-rose-200" size={30} />
          </div>
          <p className="mb-2 text-xs uppercase tracking-[0.25em] text-rose-200/80">
            Navidad 2026
          </p>
          <h1 className="mb-4 text-3xl font-serif font-semibold tracking-tight text-white">
            Feliz Navidad, mi amor
          </h1>
          <p className="mb-8 text-sm leading-relaxed text-rose-100/80">
            Hice este pequeño frasco digital para ti. Nunca se vacía, y cada vez
            que quieras recordar cuánto te amo o necesites sonreír, saca una
            nota.
          </p>
          <button
            onClick={() => setShowWelcome(false)}
            className="w-full rounded-full bg-rose-500 px-8 py-3.5 text-sm font-medium text-white shadow-lg shadow-rose-900/40 transition hover:bg-rose-400 active:scale-95"
          >
            Abrir mi frasco
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-amber-50/40 to-rose-50 text-slate-800 pb-10">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-white/75 backdrop-blur-md px-5 py-4 border-b border-rose-100">
        {view === "favorites" ? (
          <button
            onClick={() => setView("jar")}
            className="flex items-center gap-1.5 text-sm font-medium text-rose-600"
          >
            <ArrowLeft size={18} /> Volver
          </button>
        ) : (
          <h1
            onClick={handleTitleTap}
            className="select-none text-lg font-serif font-semibold text-rose-900 cursor-pointer"
          >
            El Frasco de Razones para mi amada Teresita 
          </h1>
        )}

        <button
          onClick={() => setView(view === "jar" ? "favorites" : "jar")}
          className="flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-200"
        >
          <Heart
            size={14}
            className={favoriteNotes.length > 0 ? "fill-rose-500 text-rose-500" : ""}
          />
          Favoritas ({favoriteNotes.length})
        </button>
      </header>

      <main className="mx-auto max-w-md px-5 pt-6">
        {loading ? (
          <div className="py-24 text-center text-sm text-rose-400">
            Cargando tus notas...
          </div>
        ) : view === "favorites" ? (
          <section className="space-y-4">
            <h2 className="text-xl font-serif font-semibold text-rose-900">
              Tus notas favoritas
            </h2>
            {favoriteNotes.length === 0 ? (
              <div className="rounded-2xl bg-white/80 p-8 text-center text-sm text-slate-500 border border-rose-100">
                Aún no has guardado ninguna nota con corazón.
              </div>
            ) : (
              favoriteNotes.map((note) => {
                const meta = getCategoryMeta(note.category);
                return (
                  <div
                    key={note.id}
                    className="rounded-2xl bg-white p-5 shadow-sm border border-rose-100"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${meta.bg}`}
                      >
                        {meta.label}
                      </span>
                      <button
                        onClick={() => handleToggleFavorite(note)}
                        className="text-rose-500 transition active:scale-90"
                        aria-label="Quitar de favoritas"
                      >
                        <Heart size={18} className="fill-rose-500" />
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">
                      “{note.text}”
                    </p>
                  </div>
                );
              })
            )}
          </section>
        ) : (
          <section className="flex flex-col items-center">
            {/* Filtro de categorías */}
            <div className="mb-6 flex w-full flex-wrap justify-center gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setCurrentNote(null);
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-rose-500 text-white shadow-sm"
                        : "bg-white text-slate-600 border border-rose-100 hover:bg-rose-50"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Frasco SVG */}
            <div
              onClick={handleDrawNote}
              className={`relative mb-6 cursor-pointer select-none transition-transform ${
                isShaking ? "animate-bounce" : "hover:scale-105"
              }`}
              title="Toca el frasco para sacar una nota"
            >
              <svg width="190" height="220" viewBox="0 0 190 220" fill="none">
                {/* Tapa */}
                <rect x="52" y="14" width="86" height="22" rx="8" fill="#d97706" />
                <rect x="46" y="30" width="98" height="12" rx="6" fill="#b45309" />
                {/* Listón */}
                <rect x="52" y="42" width="86" height="10" rx="5" fill="#f43f5e" />
                {/* Cuerpo de vidrio */}
                <path
                  d="M52 46C34 56 26 78 26 106V180C26 196 39 208 55 208H135C151 208 164 196 164 180V106C164 78 156 56 138 46H52Z"
                  fill="white"
                  fillOpacity="0.65"
                  stroke="#fda4af"
                  strokeWidth="3"
                />
                {/* Papelitos dentro del frasco */}
                <rect x="48" y="146" width="38" height="22" rx="6" transform="rotate(-14 48 146)" fill="#fda4af" />
                <rect x="88" y="152" width="40" height="22" rx="6" transform="rotate(11 88 152)" fill="#fde68a" />
                <rect x="64" y="168" width="42" height="22" rx="6" transform="rotate(-5 64 168)" fill="#c4b5fd" />
                <rect x="108" y="132" width="34" height="20" rx="6" transform="rotate(18 108 132)" fill="#a7f3d0" />
                <rect x="46" y="122" width="34" height="20" rx="6" transform="rotate(9 46 122)" fill="#bae6fd" />
                <rect x="78" y="128" width="36" height="20" rx="6" transform="rotate(-12 78 128)" fill="#fecdd3" />
                {/* Brillo del vidrio */}
                <path
                  d="M44 92C44 76 50 66 60 59"
                  stroke="white"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.8"
                />
              </svg>
            </div>

            {/* Botón principal */}
            <button
              onClick={handleDrawNote}
              disabled={filteredNotes.length === 0 || isShaking}
              className="mb-6 flex items-center gap-2 rounded-full bg-rose-500 px-8 py-3.5 text-sm font-medium text-white shadow-md shadow-rose-200 transition hover:bg-rose-600 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={16} className={isShaking ? "animate-spin" : ""} />
              {currentNote ? "Sacar otra nota" : "Sacar una nota"}
            </button>

            {/* Nota actual */}
            {currentNote && (
              <div className="w-full rounded-3xl bg-white p-6 shadow-lg shadow-rose-100/80 border border-rose-100 transition-all">
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      getCategoryMeta(currentNote.category).bg
                    }`}
                  >
                    {getCategoryMeta(currentNote.category).label}
                  </span>
                  <button
                    onClick={() => handleToggleFavorite(currentNote)}
                    className="rounded-full p-2 text-rose-500 transition hover:bg-rose-50 active:scale-90"
                    aria-label="Guardar en favoritas"
                  >
                    <Heart
                      size={22}
                      className={currentNote.isFavorite ? "fill-rose-500" : ""}
                    />
                  </button>
                </div>
                <p className="text-center font-serif text-lg leading-relaxed text-slate-800 py-2">
                  “{currentNote.text}”
                </p>
              </div>
            )}

            {filteredNotes.length === 0 && (
              <p className="text-center text-xs text-slate-500 mt-2">
                No hay notas en esta categoría todavía.
              </p>
            )}
          </section>
        )}
      </main>

      {/* Modal secreto para agregar notas (5 toques en el título) */}
      {showAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800">
                Agregar nueva nota
              </h3>
              <button
                onClick={() => {
                  setShowAdmin(false);
                  setFeedback("");
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddNote} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Categoría
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-rose-400 focus:outline-none"
                >
                  {CATEGORIES.filter((c) => c.id !== "todas").map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Mensaje
                </label>
                <textarea
                  rows={3}
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Escribe algo bonito para ella..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-rose-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 py-2.5 text-sm font-medium text-white hover:bg-rose-600 disabled:opacity-50"
              >
                <Plus size={16} />
                {saving ? "Guardando..." : "Guardar en el frasco"}
              </button>
            </form>

            {notes.length <= 1 && (
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
              >
                <Database size={14} />
                {seeding ? "Cargando..." : "Cargar 10 notas iniciales"}
              </button>
            )}

            {feedback && (
              <p className="mt-3 text-center text-xs font-medium text-emerald-600">
                {feedback}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}