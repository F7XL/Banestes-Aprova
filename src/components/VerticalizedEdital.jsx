import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { getVerticalizedTopicStatus } from '../lib/verticalized-edital.js';

const STATUS_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'not-started', label: 'Não iniciado' },
  { id: 'practice', label: 'Em prática' },
  { id: 'review', label: 'Revisão pendente' },
  { id: 'completed', label: 'Concluído' },
];

export default function VerticalizedEdital({
  grouped = [],
  done = {},
  studyCycle,
  onOpenTopic,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const dueIds = useMemo(
    () => new Set((studyCycle?.dueReviews || []).map((item) => item.topicId)),
    [studyCycle],
  );
  const performanceByTopic = studyCycle?.performanceByTopic || {};
  const topicCount = grouped.reduce((sum, subject) => sum + subject.items.length, 0);

  const subjects = grouped.map((subject) => {
    const items = subject.items.map((topic) => {
      const performance = performanceByTopic[topic.id];
      const status = getVerticalizedTopicStatus({
        done: Boolean(done[topic.id]),
        due: dueIds.has(topic.id),
        practiced: Boolean(performance?.total),
      });
      return { topic, performance, status };
    }).filter((item) => statusFilter === 'all' || item.status.id === statusFilter);
    const completedCount = subject.items.filter((topic) => done[topic.id]).length;
    return { subject, items, completedCount };
  }).filter((entry) => entry.items.length);

  const toggleSubject = (subjectId) => {
    setExpandedSubjects((current) => ({ ...current, [subjectId]: !current[subjectId] }));
  };

  return (
    <section className="resource-card verticalized-edital" aria-labelledby="verticalized-edital-title">
      <div className="section-head">
        <div>
          <p className="eyebrow">EDITAL VERTICALIZADO</p>
          <h2 id="verticalized-edital-title">Cobertura por tópico</h2>
        </div>
        <span className="pill">{topicCount} tópicos</span>
      </div>
      <p className="muted">Consulte o status de cada assunto, o histórico de questões e o aproveitamento. Os tópicos aparecem como não iniciado, em prática, revisão pendente ou concluído.</p>
      <div className="verticalized-edital-filters" role="group" aria-label="Filtrar tópicos por status">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={statusFilter === filter.id ? 'primary' : 'secondary'}
            aria-pressed={statusFilter === filter.id}
            onClick={() => setStatusFilter(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>
      {subjects.length ? (
        <div className="verticalized-edital-list">
          {subjects.map(({ subject, items, completedCount }) => {
            const panelId = 'verticalized-subject-' + subject.id;
            const isExpanded = Boolean(expandedSubjects[subject.id]);
            const coverage = subject.items.length ? Math.round(completedCount / subject.items.length * 100) : 0;
            return (
              <article className="verticalized-edital-subject" key={subject.id}>
                <h3>
                  <button
                    type="button"
                    className="verticalized-edital-toggle"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => toggleSubject(subject.id)}
                  >
                    <span>
                      <b>{subject.name}</b>
                      <small className="muted">{completedCount}/{subject.items.length} tópicos marcados como estudados</small>
                    </span>
                    <span className="pill">{coverage}%</span>
                    {isExpanded ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
                  </button>
                </h3>
                {isExpanded && (
                  <ul id={panelId} className="verticalized-edital-topics">
                    {items.map(({ topic, performance, status }) => (
                      <li key={topic.id}>
                        <div>
                          <b>{topic.title}</b>
                          <small className="muted">
                            {status.label}
                            {' · '}
                            {performance?.total
                              ? performance.correct + '/' + performance.total + ' questões · ' + performance.accuracy + '%'
                              : 'Sem questões respondidas'}
                          </small>
                        </div>
                        <button type="button" className="text-btn" onClick={() => onOpenTopic?.(topic.id, subject.id)}>
                          Abrir <ChevronRight size={14} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="muted">Nenhum tópico corresponde ao filtro selecionado.</p>
      )}
    </section>
  );
}
