import { useEffect, useState } from "react";

export default function RewardModal({
  level,
  stats,
  onClose,
  onNextLevel,
  hasNextLevel,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!level) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [level, onClose]);

  if (!level?.reward) return null;

  const { reward, code, title } = level;
  const snippet =
    reward.codeSnippet ||
    `// ${code} — ${reward.project}\n// Agrega reward.codeSnippet en src/data/levels.js para mostrar tu código real.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reward-modal-title"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2, 6, 23, 0.82)",
        backdropFilter: "blur(4px)",
        display: "grid",
        placeItems: "center",
        padding: "20px",
        zIndex: 50,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "720px",
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#0f172a",
          color: "#e2e8f0",
          border: "1px solid #10b981",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Cabecera */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "12px",
            borderBottom: "1px solid #1e293b",
            paddingBottom: "14px",
          }}
        >
          <div>
            <span
              style={{
                fontFamily: "monospace",
                fontSize: "0.78rem",
                color: "#34d399",
                letterSpacing: "0.06em",
              }}
            >
              {code} DESBLOQUEADO · {title}
            </span>
            <h2
              id="reward-modal-title"
              style={{ margin: "4px 0 0 0", fontSize: "1.35rem" }}
            >
              {reward.project}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            style={{
              background: "transparent",
              border: "1px solid #334155",
              color: "#cbd5e1",
              borderRadius: "6px",
              padding: "6px 10px",
              cursor: "pointer",
              fontFamily: "monospace",
            }}
          >
            ESC
          </button>
        </div>

        {/* Telemetría del nivel */}
        {stats && (
          <div
            style={{
              display: "flex",
              gap: "16px",
              flexWrap: "wrap",
              marginTop: "14px",
              fontFamily: "monospace",
              fontSize: "0.85rem",
              color: "#64ffda",
            }}
          >
            <span>Puntaje: {stats.score} pts</span>
            <span>Tiempo: {stats.elapsedSeconds}s</span>
            <span>Fallos: {stats.failedAttempts}</span>
          </div>
        )}

        {/* Resumen y stack */}
        <p
          style={{
            margin: "14px 0 10px 0",
            color: "#cbd5e1",
            lineHeight: 1.55,
          }}
        >
          {reward.summary}
        </p>

        {Array.isArray(reward.stack) && reward.stack.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
              marginBottom: "18px",
            }}
          >
            {reward.stack.map((tech) => (
              <span
                key={tech}
                style={{
                  fontSize: "0.78rem",
                  fontFamily: "monospace",
                  padding: "3px 9px",
                  borderRadius: "999px",
                  background: "#112240",
                  color: "#64ffda",
                  border: "1px solid #1e3a5f",
                }}
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {/* Snippet de código real */}
        <div
          style={{
            borderRadius: "8px",
            overflow: "hidden",
            border: "1px solid #1e293b",
            background: "#020617",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "8px 12px",
              background: "#0b1220",
              borderBottom: "1px solid #1e293b",
              fontFamily: "monospace",
              fontSize: "0.78rem",
              color: "#94a3b8",
            }}
          >
            <span>{reward.snippetLanguage || "snippet"}</span>
            <button
              type="button"
              onClick={handleCopy}
              style={{
                background: "#1e293b",
                border: "1px solid #334155",
                color: copied ? "#34d399" : "#e2e8f0",
                borderRadius: "4px",
                padding: "3px 9px",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
            >
              {copied ? "Copiado ✓" : "Copiar código"}
            </button>
          </div>

          <pre
            style={{
              margin: 0,
              padding: "14px",
              overflowX: "auto",
              fontSize: "0.84rem",
              lineHeight: 1.5,
              color: "#e2e8f0",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            <code>{snippet}</code>
          </pre>
        </div>

        {/* Acciones */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "20px",
          }}
        >
          <a
            href={reward.repoUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              color: "#64ffda",
              fontWeight: 700,
              textDecoration: "none",
              border: "1px solid #64ffda",
              padding: "9px 14px",
              borderRadius: "6px",
            }}
          >
            Ver repositorio en GitHub →
          </a>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "9px 14px",
                borderRadius: "6px",
                border: "1px solid #475569",
                background: "transparent",
                color: "#cbd5e1",
                cursor: "pointer",
              }}
            >
              Cerrar
            </button>

            {hasNextLevel && (
              <button
                type="button"
                onClick={onNextLevel}
                style={{
                  padding: "9px 16px",
                  borderRadius: "6px",
                  border: "none",
                  background: "#10b981",
                  color: "#022c22",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Siguiente nivel →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
