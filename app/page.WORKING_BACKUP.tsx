"use client";

import { useEffect, useMemo, useState } from "react";

type LayoutItem = {
  id: string;
  name: string;
  beds: number;
  baths: number;
  bonuses?: string[];
  file: string; // SVG filename inside /public/layouts/
};

type LayoutsJSON = {
  layouts: LayoutItem[];
};

type FinishChoice = {
  id: string;
  name: string;
  image: string; // path under /public (example: /finishes/exterior/metal.png)
};

type FinishesJSON = {
  exterior: FinishChoice[];
  interior: FinishChoice[];
  note?: string;
};

function classNames(...arr: Array<string | false | undefined | null>) {
  return arr.filter(Boolean).join(" ");
}

export default function HomePage() {
  const [layoutsData, setLayoutsData] = useState<LayoutsJSON | null>(null);
  const [finishesData, setFinishesData] = useState<FinishesJSON | null>(null);

  const [selectedLayoutId, setSelectedLayoutId] = useState<string | null>(null);

  const [selectedExteriorId, setSelectedExteriorId] = useState<string | null>(
    null
  );
  const [selectedInteriorId, setSelectedInteriorId] = useState<string | null>(
    null
  );

  // Load layouts.json
  useEffect(() => {
    fetch("/layouts/layouts.json")
      .then((r) => r.json())
      .then((json: LayoutsJSON) => {
        setLayoutsData(json);
        if (json.layouts?.length) setSelectedLayoutId(json.layouts[0].id);
      })
      .catch((e) => console.error("Failed to load layouts.json", e));
  }, []);

  // Load finishes.json
  useEffect(() => {
    fetch("/finishes.json")
      .then((r) => r.json())
      .then((json: FinishesJSON) => {
        setFinishesData(json);
        if (json.exterior?.length) setSelectedExteriorId(json.exterior[0].id);
        if (json.interior?.length) setSelectedInteriorId(json.interior[0].id);
      })
      .catch((e) => console.error("Failed to load finishes.json", e));
  }, []);

  const layouts = layoutsData?.layouts ?? [];

  const selectedLayout = useMemo(() => {
    if (!selectedLayoutId) return null;
    return layouts.find((l) => l.id === selectedLayoutId) ?? null;
  }, [layouts, selectedLayoutId]);

  const selectedExterior = useMemo(() => {
    if (!finishesData?.exterior?.length || !selectedExteriorId) return null;
    return (
      finishesData.exterior.find((f) => f.id === selectedExteriorId) ?? null
    );
  }, [finishesData, selectedExteriorId]);

  const selectedInterior = useMemo(() => {
    if (!finishesData?.interior?.length || !selectedInteriorId) return null;
    return (
      finishesData.interior.find((f) => f.id === selectedInteriorId) ?? null
    );
  }, [finishesData, selectedInteriorId]);

  return (
    <main style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 24 }}>
      {/* LEFT PANEL */}
      <aside
        style={{
          padding: 18,
          borderRight: "1px solid #e5e5e5",
          minHeight: "100vh",
        }}
      >
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>Housing Layouts</h1>
        <p style={{ marginTop: 0, marginBottom: 16, color: "#444" }}>
          Click a layout to preview it.
        </p>

        {/* Layout list */}
        <div style={{ display: "grid", gap: 10, marginBottom: 18 }}>
          {layouts.map((l) => (
            <button
              key={l.id}
              onClick={() => setSelectedLayoutId(l.id)}
              style={{
                textAlign: "left",
                padding: 12,
                borderRadius: 10,
                border: "1px solid #ddd",
                background: l.id === selectedLayoutId ? "#111" : "white",
                color: l.id === selectedLayoutId ? "white" : "#111",
                cursor: "pointer",
              }}
            >
              <div style={{ fontWeight: 700 }}>{l.name}</div>
              <div style={{ fontSize: 12, opacity: 0.85 }}>
                {l.beds} Bed / {l.baths} Bath
              </div>
            </button>
          ))}
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #eee" }} />

        {/* Finish options */}
        <h2 style={{ marginTop: 16, marginBottom: 8 }}>Finish Options</h2>

        {/* Exterior */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Exterior</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {(finishesData?.exterior ?? []).map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedExteriorId(f.id)}
                style={{
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid #ddd",
                  background: f.id === selectedExteriorId ? "#111" : "white",
                  color: f.id === selectedExteriorId ? "white" : "#111",
                  cursor: "pointer",
                }}
              >
                {f.name}
              </button>
            ))}
          </div>

          {selectedExterior && (
            <div style={{ marginTop: 10 }}>
              <div style={{ fontSize: 12, marginBottom: 6, color: "#444" }}>
                {selectedExterior.name}
              </div>
              <img
                src={selectedExterior.image}
                alt={selectedExterior.name}
                style={{
                  width: "100%",
                  borderRadius: 12,
                  border: "1px solid #eee",
                }}
              />
            </div>
          )}
        </div>

        {/* Interior */}
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Interior</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {(finishesData?.interior ?? []).map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedInteriorId(f.id)}
                style={{
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid #ddd",
                  background: f.id === selectedInteriorId ? "#111" : "white",
                  color: f.id === selectedInteriorId ? "white" : "#111",
                  cursor: "pointer",
                }}
              >
                {f.name}
              </button>
            ))}
          </div>

          {selectedInterior && (
            <div style={{ marginTop: 10 }}>
              <div style={{ fontSize: 12, marginBottom: 6, color: "#444" }}>
                {selectedInterior.name}
              </div>
              <img
                src={selectedInterior.image}
                alt={selectedInterior.name}
                style={{
                  width: "100%",
                  borderRadius: 12,
                  border: "1px solid #eee",
                }}
              />
            </div>
          )}
        </div>

        <div style={{ fontSize: 12, color: "#666", marginTop: 10 }}>
          {finishesData?.note ?? "Roof is always metal (fixed)."}
        </div>
      </aside>

      {/* RIGHT PANEL */}
      <section style={{ padding: 18 }}>
        <h2 style={{ marginTop: 0, marginBottom: 8 }}>Preview</h2>

        {!selectedLayout ? (
          <div style={{ color: "#666" }}>Loading layout…</div>
        ) : (
          <>
            <div style={{ marginBottom: 8, color: "#333" }}>
              <b>{selectedLayout.name}</b>{" "}
              <span style={{ color: "#666" }}>
                ({selectedLayout.beds} Bed / {selectedLayout.baths} Bath)
              </span>
            </div>

            {selectedLayout.bonuses?.length ? (
              <div style={{ marginBottom: 8, color: "#333" }}>
                <b>Bonuses:</b> {selectedLayout.bonuses.join(", ")}
              </div>
            ) : null}

            <div style={{ marginBottom: 12, color: "#666", fontSize: 12 }}>
              File: {selectedLayout.file}
            </div>

            <div
              style={{
                border: "1px solid #eaeaea",
                borderRadius: 14,
                padding: 12,
                background: "white",
                overflow: "auto",
              }}
            >
              <img
                src={`/layouts/${selectedLayout.file}`}
                alt={selectedLayout.name}
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                }}
              />
            </div>
          </>
        )}
      </section>
    </main>
  );
}
