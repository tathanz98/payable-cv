import { useEffect, useState } from 'react';

function formatElapsed(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function LevelArena({ level, isSolved, savedStats, onSolve }) {
  const [selectedOrder, setSelectedOrder] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [failedAttempts, setFailedAttempts] = useState(savedStats?.failedAttempts ?? 0);
  const [elapsedSeconds, setElapsedSeconds] = useState(savedStats?.elapsedSeconds ?? 0);
  const [score, setScore] = useState(savedStats?.score ?? null);

  useEffect(() => {
    if (isSolved) return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isSolved]);

  const handleToggleNode = (nodeId) => {
    if (isSolved) return;
    setFeedback(null);

    if (selectedOrder.includes(nodeId)) {
      setSelectedOrder((prev) => prev.filter((id) => id !== nodeId));
    } else {
      setSelectedOrder((prev) => [...prev, nodeId]);
    }
  };

  const handleReset = () => {
    if (isSolved) return;
    setSelectedOrder([]);
    setFeedback(null);
  };

  const handleDeploy = () => {
    const isExactMatch =
      selectedOrder.length === level.correctOrder.length &&
      selectedOrder.every((id, index) => id === level.correctOrder[index]);

    if (isExactMatch) {
      // Base 1000 pts, penalización leve por tiempo y por fallos (mínimo 250)
      const computedScore = Math.max(250, 1000 - failedAttempts * 150 - elapsedSeconds * 4);
      setScore(computedScore);
      setFeedback({
        type: 'success',
        text: `200 OK: Flujo estabilizado en ${formatElapsed(elapsedSeconds)}. Caso real desbloqueado.`,
      });
      onSolve({
        elapsedSeconds,
        failedAttempts,
        score: computedScore,
      });
    } else {
      const nextFailures = failedAttempts + 1;
      setFailedAttempts(nextFailures);

      const firstId = selectedOrder[0];
      const hint =
        level.errorHints[firstId] ||
        '500 Pipeline Error: El orden de ejecución no resuelve el cuello de botella.';
      setFeedback({ type: 'error', text: `${hint} (Intento fallido #${nextFailures})` });
    }
  };

  const metrics = isSolved ? level.metricsFixed : level.metricsBroken;
  const activeScore = savedStats?.score ?? score;

  return (
    <section
      style={{
        background: '#0f172a',
        color: '#e2e8f0',
        padding: '24px',
        borderRadius: '10px',
        border: `1px solid ${isSolved ? '#10b981' : '#ef4444'}`,
      }}
    >
      {/* Cabecera de telemetría */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{level.code}</span>
          <h2 style={{ margin: '4px 0' }}>{level.title}</h2>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem' }}>{level.incident}</p>
        </div>

        <div style={{ textAlign: 'right', fontFamily: 'monospace' }}>
          <div style={{ fontSize: '0.85rem', color: isSolved ? '#10b981' : '#ef4444', fontWeight: 700 }}>
            ● {metrics.status}
          </div>
          <div style={{ fontSize: '1.05rem' }}>Latencia: {metrics.latency}</div>
          <div style={{ fontSize: '0.85rem', color: '#38bdf8' }}>
            Tiempo: {formatElapsed(elapsedSeconds)} · Fallos: {failedAttempts}
          </div>
          {activeScore !== null && (
            <div style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 700 }}>
              Puntaje: {activeScore} pts
            </div>
          )}
        </div>
      </div>

      {/* Zona de nodos seleccionables */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px',
          marginTop: '24px',
        }}
      >
        {level.nodes.map((node) => {
          const orderIndex = selectedOrder.indexOf(node.id);
          const isSelected = orderIndex !== -1;

          return (
            <button
              key={node.id}
              onClick={() => handleToggleNode(node.id)}
              disabled={isSolved}
              style={{
                textAlign: 'left',
                padding: '14px',
                borderRadius: '8px',
                cursor: isSolved ? 'default' : 'pointer',
                background: isSelected ? '#1e293b' : '#020617',
                border: isSelected ? '2px solid #38bdf8' : '1px solid #334155',
                color: '#f8fafc',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <strong>{node.label}</strong>
                {isSelected && (
                  <span
                    style={{
                      background: '#38bdf8',
                      color: '#0f172a',
                      borderRadius: '999px',
                      padding: '2px 8px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    #{orderIndex + 1}
                  </span>
                )}
              </div>
              <small style={{ color: '#94a3b8' }}>{node.desc}</small>
            </button>
          );
        })}
      </div>

      {/* Botones de control */}
      {!isSolved && (
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          <button
            onClick={handleDeploy}
            disabled={selectedOrder.length !== level.nodes.length}
            style={{
              padding: '10px 18px',
              borderRadius: '6px',
              border: 'none',
              background: selectedOrder.length === level.nodes.length ? '#38bdf8' : '#334155',
              color: '#0f172a',
              fontWeight: 700,
              cursor: selectedOrder.length === level.nodes.length ? 'pointer' : 'not-allowed',
            }}
          >
            Ejecutar Pipeline ({selectedOrder.length}/{level.nodes.length})
          </button>

          <button
            onClick={handleReset}
            style={{
              padding: '10px 16px',
              borderRadius: '6px',
              border: '1px solid #475569',
              background: 'transparent',
              color: '#cbd5e1',
              cursor: 'pointer',
            }}
          >
            Reiniciar
          </button>
        </div>
      )}

      {/* Mensaje de diagnóstico */}
      {feedback && (
        <div
          style={{
            marginTop: '16px',
            padding: '12px',
            borderRadius: '6px',
            fontFamily: 'monospace',
            fontSize: '0.9rem',
            background: feedback.type === 'success' ? '#064e3b' : '#450a0a',
            color: feedback.type === 'success' ? '#a7f3d0' : '#fecaca',
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* Recompensa desbloqueada al ganar */}
      {isSolved && (
        <div
          style={{
            marginTop: '20px',
            padding: '16px',
            borderRadius: '8px',
            background: '#064e3b',
            border: '1px solid #10b981',
          }}
        >
          <h3 style={{ margin: '0 0 6px 0' }}>Caso Desbloqueado: {level.reward.project}</h3>
          <p style={{ margin: '0 0 10px 0', color: '#d1fae5' }}>{level.reward.summary}</p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <small style={{ color: '#6ee7b7' }}>{level.reward.stack.join(' · ')}</small>
            <a
              href={level.reward.repoUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#ffffff', fontWeight: 700, textDecoration: 'underline' }}
            >
              Ver repositorio en GitHub →
            </a>
          </div>
        </div>
      )}
    </section>
  );
}