import React from 'react';
import { Check } from 'lucide-react';
import { TOPIC_CYCLE_STAGES, topicCycleIndex, topicCycleState } from '../lib/study-area.js';

export default function TopicCycleIndicator({
  stage,
  variant = 'vertical',
  practiceCount = 0,
  verificationCount = 0,
  reviewIntervalDays = 1,
}) {
  const current = topicCycleIndex(stage);
  const progressLabel = current >= TOPIC_CYCLE_STAGES.length ? '4 de 4' : `${Math.min(current + 1, 4)} de 4`;

  return (
    <section className={`topic-cycle topic-cycle-${variant}`} aria-label="Ciclo deste tópico">
      {variant === 'vertical' && (
        <header className="topic-cycle-head">
          <h2>Ciclo deste tópico</h2>
          <span>{progressLabel}</span>
        </header>
      )}
      <ol className="topic-cycle-list">
        {TOPIC_CYCLE_STAGES.map((step, index) => {
          const state = topicCycleState(stage, step.id);
          const detail = state === 'done'
            ? 'Concluída'
            : step.id === 'practice'
              ? `${practiceCount} q.`
              : step.id === 'verification'
                ? `${verificationCount} q.`
                : step.id === 'review'
                  ? `D+${reviewIntervalDays || 1}`
                  : state === 'current'
                    ? 'Agora'
                    : 'A seguir';
          return (
            <li key={step.id} className={`topic-cycle-step is-${state}`}>
              {index > 0 && variant === 'compact' && <span className="topic-cycle-connector" aria-hidden="true" />}
              <span className="topic-cycle-index" aria-hidden="true">
                {state === 'done' ? <Check size={12} /> : step.number}
              </span>
              <span className="topic-cycle-copy">
                <b>{variant === 'compact' ? step.shortLabel : `${step.number}. ${step.label}`}</b>
                {variant === 'vertical' && <small>{step.description}</small>}
              </span>
              {variant === 'vertical' && <span className="topic-cycle-status">{detail}</span>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
