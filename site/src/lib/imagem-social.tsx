// Molde das imagens que aparecem quando alguém compartilha um link (WhatsApp, Facebook, X).
import { ImageResponse } from "next/og";
import { NOME_SITE } from "@/lib/site";

export const TAMANHO_SOCIAL = { width: 1200, height: 630 };

export function imagemSocial({
  etiqueta,
  titulo,
  linha,
  numeros,
}: {
  etiqueta: string;
  titulo: string;
  linha?: string;
  numeros?: { rotulo: string; valor: string }[];
}) {
  const tituloCurto = titulo.length > 90 ? `${titulo.slice(0, 87)}…` : titulo;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(180deg, #065f46 0%, #047857 100%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 700 }}>
          <div
            style={{
              display: "flex",
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "white",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#065f46" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 5 5L20 7" />
            </svg>
          </div>
          {NOME_SITE}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", fontSize: 28, color: "#a7f3d0", fontWeight: 600 }}>{etiqueta}</div>
          <div style={{ display: "flex", fontSize: tituloCurto.length > 50 ? 56 : 68, fontWeight: 800, lineHeight: 1.1 }}>
            {tituloCurto}
          </div>
          {linha && <div style={{ display: "flex", fontSize: 30, color: "#d1fae5" }}>{linha}</div>}
        </div>

        {numeros && numeros.length > 0 ? (
          <div style={{ display: "flex", gap: 20 }}>
            {numeros.map((n) => (
              <div
                key={n.rotulo}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  background: "white",
                  color: "#18181b",
                  borderRadius: 20,
                  padding: "18px 28px",
                }}
              >
                <div style={{ display: "flex", fontSize: 22, color: "#71717a" }}>{n.rotulo}</div>
                <div style={{ display: "flex", fontSize: 36, fontWeight: 800, color: "#047857" }}>{n.valor}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 28, color: "#d1fae5" }}>Grátis · dados dos editais oficiais</div>
        )}
      </div>
    ),
    TAMANHO_SOCIAL,
  );
}
