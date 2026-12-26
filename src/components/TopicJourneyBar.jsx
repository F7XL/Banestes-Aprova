import React, { useEffect, useRef } from 'react';
import { Check, Lock } from 'lucide-react';
import { journeyNodeState, journeyStatusLabel } from '../lib/study-area.js';
import { normalizeTopicStudyStage } from '../lib/study-sequence.js';

export default function TopicJourneyBar({
  subject,
  topics = [],
  currentTopicId,
  done = {},
  topicStages = {},
  performanceByTopic = {},
  onOpenTopic,
  onOpenTrail,
}) {
  const scrollerRef = useRef(null);
  const currentRef = useRef(null);
  const orderedIds = topics.map((topic) => topic.id);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [currentTopicId, topics.length]);

  if (!subject || !topics.length) return null;

  return (
    <section className="topic-journey" aria-labelledby="topic-journey-title">
      <div className="topic-journey-head">
        <div>
          <p className="topic-journey-kicker">JORNADA DA DISCIPLINA</p>
          <h2 id="topic-journey-title">Sua jornada em {subject.name}</h2>
        </div>
        <button type="button" className="secondary topic-journey-trail" onClick={onOpenTrail}>
          Ver trilha completa
        </button>
      </div>
      <ol className="topic-journey-track" ref={scrollerRef}>
        {topics.map((topic, index) => {
          const state = journeyNodeState({
            topicId: topic.id,
            currentTopicId,
            done,
            orderedIds,
          });
          const accuracy = performanceByTopic[topic.id]?.accuracy;
          const status = journeyStatusLabel({
            state,
            stage: topicStages[topic.id],
            accuracy: Number.isFinite(accuracy) ? accuracy : null,
          });
          const isCurrent = topic.id === currentTopicId;
          return (
            <li
              key={topic.id}
              className={`topic-journey-node is-${state}`}
              ref={isCurrent ? currentRef : undefined}
            >
              {index > 0 && <span className={`topic-journey-line${done[topics[index - 1].id] && (done[topic.id] || isCurrent) ? ' is-complete' : ''}`} aria-hidden="true" />}
              <button
                type="button"
                className="topic-journey-button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${topic.title} · ${status}`}
                onClick={() => onOpenTopic?.(topic.id, subject.id)}
              >
                <span className="topic-journey-marker" aria-hidden="true">
                  {state === 'done' ? <Check size={14} /> : state === 'locked' ? <Lock size={13} /> : index + 1}
                </span>
                <span className="topic-journey-copy">
                  <b>{topic.title}</b>
                  <small>{status}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function topicStageLabel(stage) {
  return normalizeTopicStudyStage(stage);
}
