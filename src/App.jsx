import { useState } from "react";
import LevelArena from "./components/LevelArena";
import RewardModal from "./components/RewardModal";
import { LEVELS } from "./data/levels";

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState([]);
  const [expressMode, setExpressMode] = useState(false);
  const [telemetryById, setTelemetryById] = useState({});
  const [rewardModalLevel, setRewardModalLevel] = useState(null);

  // Si tu archivo está en public/cv-jonathan.pdf:
  const cvUrl = `${import.meta.env.BASE_URL}cv-jonathan.pdf`;

  const currentLevel = LEVELS[currentIndex];
  const isCurrentSolved = completedIds.includes(currentLevel.id);
  const allSolved = completedIds.length === LEVELS.length;

  const handleLevelSolved = (levelId, stats) => {
    setCompletedIds((prev) =>
      prev.includes(levelId) ? prev : [...prev, levelId],
    );
    if (stats) {
      setTelemetryById((prev) => ({
        ...prev,
        [levelId]: stats,
      }));
    }
    const solvedLevel = LEVELS.find((lvl) => lvl.id === levelId);
    if (solvedLevel) setRewardModalLevel(solvedLevel);
  };

  const totalScore = Object.values(telemetryById).reduce(
    (acc, s) => acc + (s?.score ?? 0),
    0,
  );
  const totalSeconds = Object.values(telemetryById).reduce(
    (acc, s) => acc + (s?.elapsedSeconds ?? 0),
    0,
  );
  const totalFailures = Object.values(telemetryById).reduce(
    (acc, s) => acc + (s?.failedAttempts ?? 0),
    0,
  );
  const rankLabel =
    totalFailures === 0
      ? "S — Arquitecto Sin Incidentes"
      : totalFailures <= 2
        ? "A — Resolución Sólida"
        : "B — Depuración Iterativa";

  const handleNextLevel = () => {
    if (currentIndex < LEVELS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "24px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Barra superior */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          borderBottom: "1px solid #2e3440",
          paddingBottom: "16px",
          marginBottom: "20px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "1.25rem" }}>
            PLAYABLE_CV // JONATHAN
          </h1>
          <small style={{ color: "#8892b0" }}>
            Sistemas restaurados: {completedIds.length} / {LEVELS.length}
          </small>
        </div>

        <button
          onClick={() => setExpressMode((prev) => !prev)}
          style={{
            padding: "8px 14px",
            borderRadius: "6px",
            border: "1px solid #64ffda",
            background: expressMode ? "#64ffda" : "transparent",
            color: expressMode ? "#0a192f" : "#64ffda",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          {expressMode ? "Volver al Juego" : "Modo Express (CV)"}
        </button>
      </header>

      {/* Selector de niveles */}
      {!expressMode && (
        <nav
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "18px",
            flexWrap: "wrap",
          }}
        >
          {LEVELS.map((lvl, idx) => {
            const solved = completedIds.includes(lvl.id);
            const active = idx === currentIndex;
            return (
              <button
                key={lvl.id}
                onClick={() => setCurrentIndex(idx)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: active ? "1px solid #38bdf8" : "1px solid #334155",
                  background: active ? "#1e293b" : "#0f172a",
                  color: solved ? "#34d399" : "#e2e8f0",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: active ? 700 : 500,
                }}
              >
                {lvl.code} {solved ? "✓" : ""}
              </button>
            );
          })}
        </nav>
      )}

      {/* Vista Express o Arena del Nivel */}
      {expressMode ? (
        <section
          style={{
            padding: "20px",
            border: "1px solid #2e3440",
            borderRadius: "8px",
          }}
        >
          <h2>Resumen Directo de Proyectos</h2>
          <p style={{ color: "#94a3b8" }}>
            Acceso rápido para reclutadores sin completar los retos.
          </p>

          <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
            {LEVELS.map((lvl) => (
              <div
                key={lvl.id}
                style={{
                  padding: "14px",
                  background: "#112240",
                  borderRadius: "6px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <h3 style={{ margin: "0 0 6px 0" }}>{lvl.reward.project}</h3>
                  <a
                    href={lvl.reward.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "#64ffda" }}
                  >
                    GitHub →
                  </a>
                </div>
                <p style={{ margin: "0 0 8px 0", color: "#ccd6f6" }}>
                  {lvl.reward.summary}
                </p>
                <small style={{ color: "#64ffda" }}>
                  {lvl.reward.stack.join(" · ")}
                </small>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "20px" }}>
            <a
              href={cvUrl}
              download="cv-jonathan.pdf"
              style={{ color: "#64ffda", fontWeight: 700 }}
            >
              Descargar CV en PDF
            </a>
          </div>
        </section>
      ) : (
        <>
          <LevelArena
            key={currentLevel.id}
            level={currentLevel}
            isSolved={isCurrentSolved}
            savedStats={telemetryById[currentLevel.id]}
            onSolve={(stats) => handleLevelSolved(currentLevel.id, stats)}
          />

          {/* Navegación inferior tras resolver el nivel */}
          {isCurrentSolved && currentIndex < LEVELS.length - 1 && (
            <div
              style={{
                marginTop: "16px",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                onClick={handleNextLevel}
                style={{
                  padding: "10px 18px",
                  borderRadius: "6px",
                  border: "none",
                  background: "#10b981",
                  color: "#022c22",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Siguiente nivel ({LEVELS[currentIndex + 1].code}) →
              </button>
            </div>
          )}

          {/* Cierre al completar los 3 niveles */}
          {allSolved && (
            <section
              style={{
                marginTop: "20px",
                padding: "18px",
                borderRadius: "8px",
                background: "#0f172a",
                border: "1px solid #38bdf8",
                fontFamily: "monospace",
              }}
            >
              <h3
                style={{
                  margin: "0 0 8px 0",
                  fontFamily: "system-ui, sans-serif",
                }}
              >
                Auditoría completada — {rankLabel}
              </h3>
              <p
                style={{
                  margin: "0 0 12px 0",
                  color: "#cbd5e1",
                  fontFamily: "system-ui, sans-serif",
                }}
              >
                Puntaje total: <strong>{totalScore} pts</strong> · Tiempo
                acumulado: <strong>{totalSeconds}s</strong> · Intentos fallidos:{" "}
                <strong>{totalFailures}</strong>
              </p>
              <a
                href={cvUrl}
                download="cv-jonathan.pdf"
                style={{ color: "#64ffda", fontWeight: 700 }}
              >
                Descargar CV en PDF
              </a>
            </section>
          )}
        </>
      )}

      <RewardModal
        level={rewardModalLevel}
        stats={rewardModalLevel ? telemetryById[rewardModalLevel.id] : null}
        onClose={() => setRewardModalLevel(null)}
        hasNextLevel={currentIndex < LEVELS.length - 1}
        onNextLevel={() => {
          setRewardModalLevel(null);
          handleNextLevel();
        }}
      />
    </div>
  );
}
