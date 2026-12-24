import React, { useMemo, useState } from 'react';
import { readStoredJson, writeStoredJson } from '../lib/study-utils.js';
import { buildDailyStudyPlan } from '../lib/daily-study-plan.js';
import { getLocalDateKey } from '../lib/local-date.js';
import { Clock3, CheckCircle2 } from 'lucide-react';

const CAPACITIES = [60, 90, 120, 150, 180];

export default function DailyStudyPlan({ userId, topics, subjects, performanceByTopic, masteryTopics, dueReviews, errorCountsByTopic, completed, blueprint, defaultMinutes = 90, featuredTopicId = null, onOpenTopic, onStartReview }) {
  const storageKey = `trilora-daily-plan-${userId}`;
  const [saved, setSaved] = useState(() => readStoredJson(localStorage, storageKey, {}));
  const dayKey = getLocalDateKey();
  const completedTaskIds = saved.dayKey === dayKey && Array.isArray(saved.completedTaskIds) ? saved.completedTaskIds : [];
  const [capacity, setCapacity] = useState(() => CAPACITIES.includes(saved.capacity) ? saved.capacity : Math.min(120, Math.max(60, Number(defaultMinutes) || 90)));
  const plan = useMemo(() => buildDailyStudyPlan({ topics, subjects, performanceByTopic, masteryTopics, dueReviews, errorCountsByTopic, completed, completedTaskIds, maxDailyMinutes: capacity, blueprint }), [topics, subjects, performanceByTopic, masteryTopics, dueReviews, errorCountsByTopic, completed, completedTaskIds.join('|'), capacity, blueprint]);
  const visibleTasks = plan.tasks.filter((task) => task.topicId !== featuredTopicId);
  const persist = (next) => { if (writeStoredJson(localStorage, storageKey, next)) setSaved(next); };
  const toggleTask = (taskId) => {
    const current = saved.dayKey === dayKey && Array.isArray(saved.completedTaskIds) ? saved.completedTaskIds : [];
    const nextIds = current.includes(taskId) ? current.filter((id) => id !== taskId) : [...current, taskId];
    persist({ ...saved, dayKey, capacity, completedTaskIds: nextIds });
  };
  const changeCapacity = (value) => { const next = Number(value); setCapacity(next); persist({ ...saved, dayKey, capacity: next, completedTaskIds }); };

  return <section className="resource-card daily-plan-card" style={{ marginBottom: 22 }}>
    <div className="section-head"><div><p className="eyebrow">ORGANIZAÇÃO DO DIA</p><h2>Seu plano de estudo</h2></div><span className="pill">{plan.plannedMinutes} / {capacity} min planejados</span></div>
    <p className="muted daily-plan-intro">A ordem combina revisões vencidas, desempenho, mapa de domínio e distribuição do edital. O plano é recalculado para o dia atual: tarefas de dias anteriores não viram uma dívida acumulada.</p>
    <div className="daily-plan-controls">
      <label className="daily-capacity-control" htmlFor="daily-study-capacity">Tempo disponível hoje
        <select id="daily-study-capacity" value={capacity} onChange={(event) => changeCapacity(event.target.value)}>{CAPACITIES.map((minutes) => <option key={minutes} value={minutes}>{minutes} minutos ({minutes / 60} h)</option>)}</select>
      </label>
      <div className="daily-plan-metrics">
        <div className="stat"><span>Revisões vencidas</span><b>{plan.dueReviewCount}</b><small>antes do novo conteúdo</small></div>
        <div className="stat"><span>Blocos planejados</span><b>{visibleTasks.length + (featuredTopicId && plan.tasks.some(task=>task.topicId===featuredTopicId)?1:0)}</b><small>inclui a prioridade destacada</small></div>
        <div className="stat"><span>Tempo restante</span><b>{plan.remainingMinutes} min</b><small>da disponibilidade diária</small></div>
      </div>
    </div>
    {visibleTasks.length ? <ol className="daily-timeline">{visibleTasks.map((task, index) => {
      const isDone = completedTaskIds.includes(task.id);
      const isOverdue = task.type === 'review';
      return <li className={'daily-timeline-item '+(isOverdue?'is-overdue':'')+(isDone?' is-complete':'')} key={task.id}>
        <span className="daily-timeline-marker" aria-hidden="true">{isDone?<CheckCircle2 size={18}/>:String(index+1).padStart(2,'0')}</span>
        <article className="daily-task">
          <div className="daily-task-top"><span className={'daily-task-type '+(isOverdue?'overdue':'')}>{isOverdue&&<Clock3 size={14}/ >}{isOverdue?'Revisão vencida':'Conteúdo novo'}</span><span className={'daily-task-state '+(isDone?'complete':'pending')}>{isDone?'Concluído':'Pendente'}</span></div>
          <h3>{task.topicTitle}</h3>
          <p className="daily-task-subject">{task.subjectName}</p>
          <div className="daily-task-meta"><span><Clock3 size={15}/>{task.durationMinutes} min</span><span>{task.examQuestionCount === null ? (task.examBlock === 'specific' ? 'Conhecimento específico · peso 2' : 'Conhecimento geral · peso 1') : task.examQuestionCount+' questões previstas · peso '+(task.examBlock === 'specific' ? 2 : 1)}</span></div>
          <p className="daily-task-reason">{task.reason}</p>
          <div className="daily-task-actions"><button className="primary daily-task-primary" type="button" onClick={() => task.type === 'review' ? onStartReview(task.topicId, task.subjectId) : onOpenTopic(task.topicId, task.subjectId)}>{task.type === 'review' ? 'Iniciar revisão avaliada' : 'Abrir tópico'}</button><label className="daily-task-check"><input type="checkbox" checked={isDone} onChange={() => toggleTask(task.id)} aria-label={(isDone?'Desmarcar conclusão de ':'Marcar como concluído: ')+task.topicTitle}/><span>{isDone?'Bloco concluído':'Marcar bloco concluído'}</span></label></div>
        </article>
      </li>;
    })}</ol> : <p className="muted">Não há tarefas adicionais pendentes para este tempo de estudo. A prioridade do dia está destacada acima.</p>}
    <p className="hint">Os pesos seguem a composição do simulado do edital (30 pontos gerais e 80 específicos). A prioridade individual também considera seus resultados; ela não representa uma nota oficial do edital.</p>
  </section>;
}
