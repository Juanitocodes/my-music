"use client";

import { useEffect, useState, useCallback } from "react";

type Track = {
  id: number;
  title: string;
  artist: string;
  album: string | null;
  year: number | null;
  genre: string | null;
};

export default function Home() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [search, setSearch] = useState("");
  const [filterGenre, setFilterGenre] = useState("");
  const [sortBy, setSortBy] = useState<keyof Track>("title");
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", artist: "", album: "", year: "", genre: "" });
  const [saving, setSaving] = useState(false);

  const fetchTracks = useCallback(async () => {
    const res = await fetch("/api/tracks");
    const data = await res.json();
    setTracks(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchTracks(); }, [fetchTracks]);

  const genres = [...new Set(tracks.map((t) => t.genre).filter(Boolean))].sort() as string[];

  const filtered = tracks
    .filter((t) => {
      const q = search.toLowerCase();
      return (
        (!q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q) || (t.album ?? "").toLowerCase().includes(q)) &&
        (!filterGenre || t.genre === filterGenre)
      );
    })
    .sort((a, b) => {
      const va = String(a[sortBy] ?? "").toLowerCase();
      const vb = String(b[sortBy] ?? "").toLowerCase();
      return va < vb ? -1 : va > vb ? 1 : 0;
    });

  async function addTrack() {
    if (!form.title.trim() || !form.artist.trim()) return alert("Title and Artist are required.");
    setSaving(true);
    await fetch("/api/tracks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, year: form.year ? Number(form.year) : null }),
    });
    setForm({ title: "", artist: "", album: "", year: "", genre: "" });
    setModalOpen(false);
    setSaving(false);
    fetchTracks();
  }

  async function deleteTrack(id: number) {
    setTracks((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tracks/${id}`, { method: "DELETE" });
  }

  return (
    <>
      <header style={{ padding: "48px 32px 24px", borderBottom: "1px solid #222" }}>
        <h1 style={{ fontSize: "2.4rem", fontWeight: 700, letterSpacing: "-0.5px" }}>My Music</h1>
        <p style={{ color: "#888", marginTop: 6, fontSize: "0.95rem" }}>Your personal music collection</p>
      </header>

      <div style={{ display: "flex", gap: 12, padding: "20px 32px", alignItems: "center", flexWrap: "wrap", borderBottom: "1px solid #1a1a1a" }}>
        <input
          type="text"
          placeholder="Search by title, artist, or album..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select value={filterGenre} onChange={(e) => setFilterGenre(e.target.value)} style={selectStyle}>
          <option value="">All genres</option>
          {genres.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as keyof Track)} style={selectStyle}>
          <option value="title">Sort: Title</option>
          <option value="artist">Sort: Artist</option>
          <option value="year">Sort: Year</option>
          <option value="album">Sort: Album</option>
        </select>
        <button onClick={() => setModalOpen(true)} style={btnPrimary}>+ Add Track</button>
      </div>

      <div style={{ padding: "12px 32px", fontSize: "0.82rem", color: "#555" }}>
        {loading ? "Loading..." : `${filtered.length} of ${tracks.length} track${tracks.length !== 1 ? "s" : ""}`}
      </div>

      <div style={{ padding: "0 32px 48px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "36px 1fr 1fr 140px 70px 90px 36px", gap: 12, padding: "8px 12px", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#555", borderBottom: "1px solid #1a1a1a", marginBottom: 4 }}>
          <span>#</span><span>Title</span><span>Artist</span><span>Album</span><span>Year</span><span>Genre</span><span></span>
        </div>

        {loading ? null : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 32px", color: "#444" }}>
            <div style={{ fontSize: "2rem" }}>♪</div>
            <p style={{ marginTop: 8, fontSize: "0.9rem" }}>
              {tracks.length === 0 ? "No tracks yet. Add your first one!" : "No results found."}
            </p>
          </div>
        ) : (
          filtered.map((t, i) => (
            <TrackRow key={t.id} track={t} index={i + 1} onDelete={deleteTrack} />
          ))
        )}
      </div>

      {modalOpen && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}
        >
          <div style={{ background: "#1a1a1a", border: "1px solid #2e2e2e", borderRadius: 14, padding: 32, width: "100%", maxWidth: 460, margin: 16 }}>
            <h2 style={{ fontSize: "1.2rem", marginBottom: 24 }}>Add Track</h2>
            {(["title", "artist", "album", "year", "genre"] as const).map((field) => (
              <div key={field} style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: "0.8rem", color: "#888", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {field}{field === "title" || field === "artist" ? " *" : ""}
                </label>
                <input
                  type={field === "year" ? "number" : "text"}
                  placeholder={field === "year" ? "e.g. 2024" : field === "genre" ? "e.g. Hip-Hop, Jazz, Rock..." : `${field.charAt(0).toUpperCase() + field.slice(1)}`}
                  value={form[field]}
                  onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                  style={{ ...inputStyle, width: "100%", background: "#111" }}
                />
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
              <button onClick={() => setModalOpen(false)} style={btnGhost}>Cancel</button>
              <button onClick={addTrack} disabled={saving} style={btnPrimary}>{saving ? "Adding..." : "Add"}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TrackRow({ track: t, index, onDelete }: { track: Track; index: number; onDelete: (id: number) => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: "grid", gridTemplateColumns: "36px 1fr 1fr 140px 70px 90px 36px", gap: 12, alignItems: "center", padding: "10px 12px", borderRadius: 8, background: hovered ? "#191919" : "transparent", transition: "background 0.15s" }}
    >
      <span style={{ color: "#555", fontSize: "0.85rem", textAlign: "center" }}>{index}</span>
      <span style={{ fontWeight: 500, fontSize: "0.92rem" }}>{t.title}</span>
      <span style={{ color: "#888", fontSize: "0.88rem" }}>{t.artist}</span>
      <span style={{ color: "#666", fontSize: "0.85rem" }}>{t.album || "—"}</span>
      <span style={{ color: "#555", fontSize: "0.85rem" }}>{t.year || "—"}</span>
      <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 600, background: "#1e1e1e", color: "#888", border: "1px solid #2a2a2a" }}>{t.genre || "—"}</span>
      <button
        onClick={() => onDelete(t.id)}
        style={{ background: "none", border: "none", color: "#444", fontSize: "1rem", cursor: "pointer", padding: 4, borderRadius: 4, opacity: hovered ? 1 : 0, transition: "opacity 0.15s, color 0.15s" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#e05c5c")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "#444")}
      >✕</button>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  flex: 1, minWidth: 200, padding: "9px 14px", background: "#1c1c1c", border: "1px solid #2e2e2e",
  borderRadius: 8, color: "#e8e8e8", fontSize: "0.9rem", outline: "none",
};

const selectStyle: React.CSSProperties = {
  padding: "9px 14px", background: "#1c1c1c", border: "1px solid #2e2e2e",
  borderRadius: 8, color: "#e8e8e8", fontSize: "0.9rem", outline: "none", cursor: "pointer",
};

const btnPrimary: React.CSSProperties = {
  padding: "9px 18px", borderRadius: 8, border: "none", fontSize: "0.9rem",
  fontWeight: 600, cursor: "pointer", background: "#e8e8e8", color: "#0f0f0f",
};

const btnGhost: React.CSSProperties = {
  padding: "9px 18px", borderRadius: 8, border: "1px solid #2e2e2e",
  fontSize: "0.9rem", fontWeight: 600, cursor: "pointer", background: "#1c1c1c", color: "#e8e8e8",
};
