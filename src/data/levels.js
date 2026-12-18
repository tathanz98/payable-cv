export const LEVELS = [
  {
    id: 1,
    code: 'SYS-01',
    title: 'Cuello de Botella en Pedidos',
    subtitle: 'OrderFlow Bridge — Arquitectura Frontend',
    incident:
      'Los pedidos entran más rápido de lo que el navegador puede renderizar. Reconstruye el pipeline en el orden correcto para estabilizar el sistema.',
    metricsBroken: { latency: '840ms', status: 'CRITICAL' },
    metricsFixed: { latency: '42ms', status: 'STABLE' },
    nodes: [
      { id: 'render', label: 'Renderizado en lotes', desc: 'Actualiza el DOM en bloques controlados' },
      { id: 'validate', label: 'Validación de payload', desc: 'Descarta pedidos malformados antes de procesar' },
      { id: 'buffer', label: 'Cola / Buffer', desc: 'Amortigua picos de tráfico en memoria' },
    ],
    correctOrder: ['validate', 'buffer', 'render'],
    errorHints: {
      render: '504 Timeout: No puedes renderizar antes de validar y amortiguar el flujo.',
      buffer: '400 Bad Request: El buffer se está llenando con pedidos inválidos sin filtrar.',
    },
    reward: {
      project: 'OrderFlow Bridge',
      stack: ['React', 'Vite', 'JavaScript', 'CSS'],
      summary:
        'Frontend diseñado para procesar flujos de pedidos en tiempo real evitando bloqueos de interfaz mediante separación de validación, estado en cola y actualización controlada.',
      repoUrl: 'https://github.com/tu-usuario/orderflow-bridge',
      snippetLanguage: 'javascript',
      codeSnippet: `export function enqueueBatch(queue, incoming, batchSize = 25) {
  const valid = incoming.filter((order) => order?.id && Array.isArray(order.items));
  queue.push(...valid);
  return queue.splice(0, batchSize);
}`,
    },
  },
  {
    id: 2,
    code: 'SYS-02',
    title: 'Pipeline de Telemetría Corrupta',
    subtitle: 'Python / Django & Análisis de Datos',
    incident:
      'El reporte de métricas falla por registros duplicados, nulos y formatos inconsistentes. Ordena las etapas del pipeline antes de exportar.',
    metricsBroken: { latency: '1420ms', status: 'DEGRADED' },
    metricsFixed: { latency: '68ms', status: 'STABLE' },
    nodes: [
      { id: 'export', label: 'Salida JSON / API', desc: 'Entrega el dataset listo para vistas Django o dashboards' },
      { id: 'ingest', label: 'Ingesta cruda', desc: 'Recibe eventos desde archivos, logs o endpoints' },
      { id: 'clean', label: 'Limpieza (Nulls / Dupes)', desc: 'Normaliza tipos, elimina duplicados y filtra vacíos' },
      { id: 'transform', label: 'Agregación y métricas', desc: 'Calcula promedios, retención y ventanas de tiempo' },
    ],
    correctOrder: ['ingest', 'clean', 'transform', 'export'],
    errorHints: {
      export: '500 Serialization Error: No puedes exportar un reporte sin ingerir ni limpiar datos.',
      transform: 'NaN Anomaly: Las métricas se corrompen si agregas antes de limpiar nulos y duplicados.',
      clean: 'Missing Source: No hay lotes cargados en memoria para ejecutar la limpieza.',
    },
    reward: {
      project: 'Motor de Analítica y Modelos Django',
      stack: ['Python', 'Django', 'Pandas / Data Analysis', 'SQL'],
      summary:
        'Enfoque backend y analítico para estructurar datos desde cero, validar reglas de negocio y exponer métricas confiables para aplicaciones web.',
      repoUrl: 'https://github.com/tu-usuario/django-data-pipeline',
      snippetLanguage: 'python',
      codeSnippet: `def clean_telemetry(rows):
    seen = set()
    cleaned = []
    for row in rows:
        event_id = row.get("event_id")
        if not event_id or event_id in seen or row.get("latency_ms") is None:
            continue
        seen.add(event_id)
        cleaned.append({**row, "latency_ms": float(row["latency_ms"])})
    return cleaned`,
    },
  },
  {
    id: 3,
    code: 'SYS-03',
    title: 'Caída de Sincronía en Vivo',
    subtitle: 'Tiempo Real, Streaming & Experiencias Web',
    incident:
      'Un flujo de eventos interactivos (chat, estado de partida o escena 3D) sufre cortes por saturación. Configura la estrategia de transporte correcta.',
    metricsBroken: { latency: '610ms', status: 'PACKET_LOSS' },
    metricsFixed: { latency: '19ms', status: 'OPTIMAL' },
    nodes: [
      { id: 'fallback', label: 'Reconexión / Fallback ligero', desc: 'Recupera sesión sin perder el estado del cliente' },
      { id: 'socket', label: 'Canal persistente (WebSockets)', desc: 'Empuja eventos bidireccionales de baja latencia' },
      { id: 'priority', label: 'Priorización de frames', desc: 'Descarta estados viejos y prioriza el último snapshot' },
    ],
    correctOrder: ['socket', 'priority', 'fallback'],
    errorHints: {
      priority: 'No Stream Active: Define primero el canal de transporte antes de priorizar frames.',
      fallback: 'Idle Loop: El fallback por sí solo no resuelve la latencia del flujo principal.',
    },
    reward: {
      project: 'Escenas Interactivas y Prototipos Web',
      stack: ['HTML5', 'CSS', 'JavaScript', 'OBS / WebSockets'],
      summary:
        'Prototipos interactivos en navegador —incluyendo escenas 3D y mecánicas de juego ligeras— optimizados para cargar rápido sin dependencias pesadas.',
      repoUrl: 'https://github.com/tu-usuario/interactive-web-labs',
      snippetLanguage: 'javascript',
      codeSnippet: `export function keepLatestSnapshot(socket, state) {
  if (socket.readyState !== WebSocket.OPEN) return false;
  socket.send(JSON.stringify({ type: 'SNAPSHOT', seq: state.seq, payload: state.frame }));
  return true;
}`,
    },
  },
];