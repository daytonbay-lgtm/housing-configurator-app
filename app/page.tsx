"use client";

import React, { useEffect, useMemo, useState } from "react";

type Layout = {
  id: string;
  name: string;
  beds: number;
  baths: number;
  bonuses?: string[];
  file: string; // SVG filename in /public/layouts/
};

type LayoutsJson = {
  layouts: Layout[];
};

type FinishOption = {
  id: string;     // used as value
  label: string;  // shown in dropdown
  img: string;    // path under /public (starts with /)
};

const EXTERIOR_OPTIONS: FinishOption[] = [
  { id: "stucco", label: "Stucco", img: "/finishes/exterior/stucco.png" },
  { id: "brick", label: "Brick", img: "/finishes/exterior/brick.png" },
  { id: "metal", label: "Metal", img: "/finishes/exterior/metal.png" },
];

const INTERIOR_OPTIONS: FinishOption[] = [
  { id: "sand_lvp", label: "Sand Cabinets + LVP", img: "/finishes/interior/sand_lvp.png" },
  { id: "white_tile", label: "White Cabinets + Tile", img: "/finishes/interior/white_tile.png" },
  { id: "gray_carpet", label: "Gray Cabinets + Carpet", img: "/finishes/interior/gray_carpet.png" },
];

export default function Page() {
  const [layouts, setLayouts] = useState<Layout[]>([]);
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>("");

  const [selectedExterior, setSelectedExterior] = useState<string>(EXTERIOR_OPTIONS[0].id);
  const [selectedInterior, setSelectedInterior] = useState<string>(INTERIOR_OPTIONS[0].id);

  // Load layouts.json from /public/layouts/layouts.json
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/layouts/layouts.json", { cache: "no-store" });
        if (!res.ok) throw new Error(`Failed to load layouts.json (${res.status})`);
        const data = (await res.json()) as LayoutsJson;

        if (cancelled) return;

        const list = Array.isArray(data.layouts) ? data.layouts : [];
        setLayouts(list);
        if (list.length && !selectedLayoutId) setSelectedLayoutId(list[0].id);
      } catch (e) {
        console.error(e);
        if (!cancelled) setLayouts([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedLayoutId]);

  const selectedLayout = useMemo(
    () => layouts.find((l) => l.id === selectedLayoutId) ?? null,
    [layouts, selectedLayoutId]
  );

  const exteriorObj = useMemo(
    () => EXTERIOR_OPTIONS.find((o) => o.id === selectedExterior) ?? EXTERIOR_OPTIONS[0],
    [selectedExterior]
  );

  const interiorObj = useMemo(
    () => INTERIOR_OPTIONS.find((o) => o.id === selectedInterior) ?? INTERIOR_OPTIONS[0],
    [selectedInterior]
  );

  // This creates a printable page with images, then opens print dialog (Save as PDF).
  function downloadPdf() {
    if (!selectedLayout) return;

    const origin = window.location.origin;

    const layoutImg = `${origin}/layouts/${encodeURIComponent(selectedLayout.file)}`;
    const extImg = `${origin}${exteriorObj.img}`;
    const intImg = `${origin}${interiorObj.img}`;

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>My Home Selection</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; margin: 24px; color: #111; }
    h1 { margin: 0 0 12px 0; }
    .meta { margin: 0 0 18px 0; font-size: 14px; color: #333; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
    .card { border: 1px solid #ddd; border-radius: 12px; padding: 14px; }
    .label { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #666; margin-bottom: 6px; }
    .big { font-size: 18px; font-weight: 700; margin-bottom: 6px; }
    .row { display: flex; gap: 10px; flex-wrap: wrap; font-size: 14px; }
    .pill { display: inline-block; border: 1px solid #ddd; border-radius: 999px; padding: 4px 10px; }
    img { max-width: 100%; height: auto; display: block; border-radius: 10px; }
    .imgCard { border: 1px solid #eee; border-radius: 12px; padding: 10px; background: #fafafa; }
    .imgTitle { font-weight: 700; margin: 0 0 8px 0; }
    .layoutWrap { margin-top: 14px; }
    @media print {
      body { margin: 0.5in; }
      .grid { grid-template-columns: 1fr 1fr; }
    }
  </style>
</head>
<body>
  <h1>My Home Selection</h1>
  <p class="meta">Generated from your Housing Configurator</p>

  <div class="card">
    <div class="label">Layout</div>
    <div class="big">${escapeHtml(selectedLayout.name)}</div>
    <div class="row">
      <span class="pill">Beds: ${selectedLayout.beds}</span>
      <span class="pill">Baths: ${selectedLayout.baths}</span>
      <span class="pill">Roof: Metal (fixed)</span>
    </div>
    ${
      selectedLayout.bonuses?.length
        ? `<div style="margin-top:10px"><div class="label">Bonuses</div>${selectedLayout.bonuses
            .map((b) => `<span class="pill">${escapeHtml(b)}</span>`)
            .join(" ")}</div>`
        : ""
    }
    <div class="layoutWrap">
      <div class="label">Layout Preview</div>
      <div class="imgCard">
        <img src="${layoutImg}" alt="Layout" />
      </div>
    </div>
  </div>

  <div style="height:14px"></div>

  <div class="grid">
    <div class="imgCard">
      <p class="imgTitle">Exterior: ${escapeHtml(exteriorObj.label)}</p>
      <img src="${extImg}" alt="Exterior" />
    </div>
    <div class="imgCard">
      <p class="imgTitle">Interior: ${escapeHtml(interiorObj.label)}</p>
      <img src="${intImg}" alt="Interior" />
    </div>
  </div>

  <script>
    // Wait a moment so images load, then open print dialog.
    setTimeout(() => window.print(), 600);
  </script>
</body>
</html>`;

    const w = window.open("", "_blank");
    if (!w) return;
    w.document.open();
    w.document.write(html);
    w.document.close();
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial, Helvetica, sans-serif", color: "#111" }}>
      <h1 style={{ margin: "0 0 16px 0" }}>Housing Configurator</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "320px 1fr 340px",
          gap: 16,
          alignItems: "start",
        }}
      >
        {/* LEFT: Layout list */}
        <div style={panelStyle}>
          <h2 style={panelTitle}>Layouts</h2>

          <div style={{ maxHeight: "78vh", overflow: "auto", paddingRight: 6 }}>
            {layouts.map((l) => {
              const active = l.id === selectedLayoutId;
              return (
                <button
                  key={l.id}
                  onClick={() => setSelectedLayoutId(l.id)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    border: "1px solid #ddd",
                    borderRadius: 12,
                    padding: 12,
                    marginBottom: 10,
                    background: active ? "#111827" : "#fff",
                    color: active ? "#fff" : "#111",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>{l.name}</div>
                  <div style={{ fontSize: 13, opacity: active ? 0.9 : 0.75 }}>
                    Beds: {l.beds} &nbsp;&nbsp; Baths: {l.baths}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* MIDDLE: Layout preview */}
        <div style={panelStyle}>
          <h2 style={panelTitle}>Preview</h2>

          <div
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 14,
              padding: 12,
              minHeight: "78vh",
              background: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {selectedLayout ? (
              <img
                src={`/layouts/${selectedLayout.file}`}
                alt={selectedLayout.name}
                style={{
                  maxWidth: "100%",
                  maxHeight: "72vh",
                  objectFit: "contain",
                }}
              />
            ) : (
              <div style={{ color: "#666" }}>Loading layouts…</div>
            )}
          </div>
        </div>

        {/* RIGHT: Finish options + summary */}
        <div style={panelStyle}>
          <h2 style={panelTitle}>Finish Options</h2>

          {/* Exterior */}
          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 8px 0" }}>Exterior</h3>

            <div style={{ fontSize: 12, color: "#666", marginBottom: 6 }}>Siding (cheap options)</div>

            <select
              value={selectedExterior}
              onChange={(e) => setSelectedExterior(e.target.value)}
              style={selectStyle}
            >
              {EXTERIOR_OPTIONS.map((o) => (
                <option key={o.id} value={o.id} style={optionStyle}>
                  {o.label}
                </option>
              ))}
            </select>

            <div style={{ fontSize: 12, color: "#666", marginTop: 10 }}>Roof: Metal (fixed)</div>

            <div style={{ marginTop: 10 }}>
              <img
                src={exteriorObj.img}
                alt={exteriorObj.label}
                style={{
                  width: "100%",
                  borderRadius: 12,
                  border: "1px solid #e5e7eb",
                  background: "#fafafa",
                }}
              />
            </div>
          </div>

          {/* Interior */}
          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 8px 0" }}>Interior</h3>

            <div style={{ fontSize: 12, color: "#666", marginBottom: 6 }}>Cabinets + floor combo</div>

            <select
              value={selectedInterior}
              onChange={(e) => setSelectedInterior(e.target.value)}
              style={selectStyle}
            >
              {INTERIOR_OPTIONS.map((o) => (
                <option key={o.id} value={o.id} style={optionStyle}>
                  {o.label}
                </option>
              ))}
            </select>

            <div style={{ marginTop: 10 }}>
              <img
                src={interiorObj.img}
                alt={interiorObj.label}
                style={{
                  width: "100%",
                  borderRadius: 12,
                  border: "1px solid #e5e7eb",
                  background: "#fafafa",
                }}
              />
            </div>
          </div>

          {/* Summary + PDF */}
          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 10px 0" }}>Final selection summary</h3>

            <div style={{ fontSize: 12, color: "#666" }}>Layout</div>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>
              {selectedLayout ? selectedLayout.name : "—"}
            </div>

            {selectedLayout && (
              <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                <span style={pillStyle}>Beds: {selectedLayout.beds}</span>
                <span style={pillStyle}>Baths: {selectedLayout.baths}</span>
              </div>
            )}

            <div style={{ fontSize: 12, color: "#666" }}>Exterior</div>
            <div style={{ marginBottom: 8 }}>
              Siding: <b>{exteriorObj.label}</b>
              <br />
              Roof: <b>Metal</b>
            </div>

            <div style={{ fontSize: 12, color: "#666" }}>Interior</div>
            <div style={{ marginBottom: 12 }}>
              <b>{interiorObj.label}</b>
            </div>

            <button
              onClick={downloadPdf}
              disabled={!selectedLayout}
              style={{
                width: "100%",
                border: "none",
                borderRadius: 12,
                padding: "12px 14px",
                background: selectedLayout ? "#111827" : "#9ca3af",
                color: "#fff",
                cursor: selectedLayout ? "pointer" : "not-allowed",
                fontWeight: 700,
              }}
            >
              Download my choices (PDF)
            </button>

            <div style={{ marginTop: 10, fontSize: 12, color: "#666" }}>
              This opens a printable page. In the print dialog, choose <b>Save as PDF</b>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Ensures our printable page doesn't break if names include special characters */
function escapeHtml(str: string) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const panelStyle: React.CSSProperties = {
  border: "1px solid #d1d5db",
  borderRadius: 18,
  padding: 14,
  background: "#fff",
};

const panelTitle: React.CSSProperties = {
  margin: "0 0 12px 0",
  fontSize: 18,
};

const cardStyle: React.CSSProperties = {
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 12,
  marginBottom: 12,
  background: "#fff",
};

const pillStyle: React.CSSProperties = {
  border: "1px solid #e5e7eb",
  borderRadius: 999,
  padding: "4px 10px",
  fontSize: 13,
};

const selectStyle: React.CSSProperties = {
  width: "100%",
  borderRadius: 12,
  border: "1px solid #d1d5db",
  padding: "10px 12px",
  background: "#fff",
  color: "#111",       // <-- fixes invisible text
  fontSize: 14,
  outline: "none",
};

const optionStyle: React.CSSProperties = {
  color: "#111",       // <-- fixes invisible text inside dropdown list
  background: "#fff",
};
