import React, { useMemo, useState } from 'react';
import { readStoredJson, writeStoredJson } from '../lib/study-utils.js';
import { buildDailyStudyPlan } from '../lib/daily-study-plan.js';
import { getLocalDateKey } from '../lib/local-date.js';

const CAPACITIES = [60, 90, 120, 150, 180];

export default function DailyStudyPlan({ userId, topics, subjects, performanceByTopic, masteryTopics, dueReviews, errorCountsByTopic, completed, blueprint, defaultMinutes = 90, onOpenTopic, onStartReview }) {
  const storageKey = `trilora-daily-plan-${userId}`;
  const [saved, setSaved] = useState(() => readStoredJson(localStorage, storageKey, {}));
  const dayKey = getLocalDateKey();
  const completedTaskIds = saved.dayKey === dayKey && Array.isArray(saved.completedTaskIds) ? saved.completedTaskIds : [];
  const [capacity, setCapacity] = useState(() => CAPACITIES.includes(saved.capacity) ? saved.capacity : Math.min(120, Math.max(60, Number(defaultMinutes) || 90)));
  const plan = useMemo(() => buildDailyStudyPlan({ topics, subjects, performanceByTopic, masteryTopics, dueReviews, errorCountsByTopic, completed, completedTaskIds, maxDailyMinutes: capacity, blueprint }), [topics, subjects, performanceByTopic, masteryTopics, dueReviews, errorCountsByTopic, completed, completedTaskIds.join('|'), capacity, blueprint]);
  const persist = (next) => { if (writeStoredJson(localStorage, storageKey, next)) setSaved(next); };
  const toggleTask = (taskId) => {
    const current = saved.dayKey === dayKey && Array.isArray(saved.completedTaskIds) ? saved.completedTaskIds : [];
    const nextIds = current.includes(taskId) ? current.filter((id) => id !== taskId) : [...current, taskId];
    persist({ ...saved, dayKey, capacity, completedTaskIds: nextIds });
  };
  const changeCapacity = (value) => { const next = Number(value); setCapacity(next); persist({ ...saved, dayKey, capacity: next, completedTaskIds }); };

  return <section className="resource-card" style={{ marginBottom: 22 }}>
    <div className="section-head"><div><p className="eyebrow">INTELIGÊNCIA DE APRENDIZAGEM · HOJE</p><h2>Seu plano de estudo</h2></div><span className="pill">{plan.plannedMinutes} / {capacity} min</span></div>
    <p className="muted">A ordem combina revisões vencidas, desempenho, mapa de domínio e distribuição do edital. O plano é recalculado para o dia atual: tarefas de dias anteriores não viram uma dívida acumulada.</p>
    <label className="stat" style={{ display: 'inline-grid', minWidth: 190, marginBottom: 14 }}>Tempo disponível hoje
      <select value={capacity} onChange={(event) => changeCapacity(event.target.value)}>{CAPACITIES.map((minutes) => <option key={minutes} value={minutes}>{minutes} minutos ({minutes / 60} h)</option>)}</select>
    </label>
    <div className="stats"><div className="stat"><span>Revisões vencidas</span><b>{plan.dueReviewCount}</b><small>antes do novo conteúdo</small></div><div className="stat"><span>Blocos planejados</span><b>{plan.tasks.length}</b><small>tarefas dentro do limite</small></div><div className="stat"><span>Tempo restante</span><b>{plan.remainingMinutes} min</b><small>sem ultrapassar sua disponibilidade</small></div></div>
    {plan.tasks.length ? <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>{plan.tasks.map((task) => <article key={task.id} style={{ display: 'grid', gap: 7, padding: 13, border: '1px solid #e2e8f0', borderRadius: 11 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}><b>{task.order}. {task.topicTitle}</b><span className="pill">{task.label} · {task.durationMinutes} min</span></div>
      <small className="muted">{task.subjectName} · {task.examQuestionCount === null ? (task.examBlock === 'specific' ? 'Conhecimento específico · peso 2' : 'Conhecimento geral · peso 1') : `${task.examQuestionCount} questões previstas · peso ${task.examBlock === 'specific' ? 2 : 1}`}</small>
      <p style={{ margin: 0 }}>{task.reason}</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="primary" type="button" onClick={() => task.type === 'review' ? onStartReview(task.topicId, task.subjectId) : onOpenTopic(task.topicId, task.subjectId)}>{task.type === 'review' ? 'Iniciar revisão avaliada' : 'Abrir tópico'}</button><button className="secondary" type="button" aria-pressed={completedTaskIds.includes(task.id)} onClick={() => toggleTask(task.id)}>{completedTaskIds.includes(task.id) ? 'Desfazer conclusão' : 'Marcar bloco concluído'}</button></div>
    </article>)}</div> : <p className="muted">Não há tarefas pendentes para este tempo de estudo. Continue revisando o mapa de domínio ou aumente sua disponibilidade diária.</p>}
    <p className="hint">Os pesos seguem a composição do simulado do edital (30 pontos gerais e 80 específicos). A prioridade individual também considera seus resultados; ela não representa uma nota oficial do edital.</p>
  </section>;
}
