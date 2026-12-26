import React, { useEffect, useRef } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import TopicCycleIndicator from './TopicCycleIndicator.jsx';
import TopicJourneyBar from './TopicJourneyBar.jsx';
import { SHORTCUT_HINT } from '../lib/question-shortcuts.js';

function DrawerSection({ id, title, defaultOpen = true, children }) {
  return (
    <details className="study-drawer-section" open={defaultOpen}>
      <summary id={id}>{title}</summary>
      <div className="study-drawer-section-body">{children}</div>
    </details>
  );
}

export default function StudyDrawer({
  open,
  onClose,
  triggerRef,
  tocSections = [],
  activeSection,
  onSelectSection,
  sectionHeading,
  sectionAnchor,
  subject,
  grouped = [],
  done = {},
  currentTopicId,
  onOpenTopic,
  onOpenSubject,
  topicStages = {},
  performanceByTopic = {},
  onOpenTrail,
  stage,
  practiceCount = 0,
  verificationCount = 0,
  reviewIntervalDays = 1,
  lesson,
  videoHref,
  videoActionLabel,
  readingMinutes,
  sectionCount,
  practiceQuestionCount,
  examWeight,
  todayStudyMinutes = 0,
  goalMinutes = 120,
  focusPercent = 0,
  marked = false,
  onToggleStudied,
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    const previousFocus = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const getFocusable = () =>
      Array.from(
        panel?.querySelectorAll(
          'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])',
        ) || [],
      );
    panel?.querySelector('.study-drawer-body')?.scrollTo(0, 0);
    getFocusable()[0]?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusable();
      if (!items.length) {
        event.preventDefault();
        panel?.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      const trigger = triggerRef?.current;
      if (trigger && typeof trigger.focus === 'function') trigger.focus();
      else if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  return (
    <div
      className="study-drawer-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <aside
        ref={panelRef}
        className="study-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="study-drawer-title"
        tabIndex={-1}
      >
        <header className="study-drawer-head">
          <h2 id="study-drawer-title">Índice</h2>
          <button type="button" className="study-drawer-close" aria-label="Fechar índice" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        <div className="study-drawer-body">
          <DrawerSection id="study-drawer-index" title="Índice">
            {tocSections.length ? (
              <ol className="study-drawer-toc">
                {tocSections.map((part) => (
                  <li key={part.index}>
                    <button
                      type="button"
                      className={activeSection === sectionAnchor(part) ? 'is-active' : ''}
                      onClick={() => {
                        onSelectSection?.(part);
                        onClose?.();
                      }}
                    >
                      <span>{String(part.index + 1).padStart(2, '0')}</span>
                      {sectionHeading(part)}
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">Nenhuma seção disponível nesta teoria.</p>
            )}
          </DrawerSection>

          <DrawerSection id="study-drawer-topics" title="Tópicos da disciplina">
            <div className="study-drawer-topic-list">
              {(subject?.items || []).map((topic) => (
                <button
                  type="button"
                  key={topic.id}
                  className={(currentTopicId === topic.id ? 'is-current ' : '') + (done[topic.id] ? 'is-done' : '')}
                  aria-current={currentTopicId === topic.id ? 'page' : undefined}
                  onClick={() => {
                    onOpenTopic?.(topic.id, subject.id);
                    onClose?.();
                  }}
                >
                  <span className="topic-dot">{done[topic.id] ? <Check size={11} /> : null}</span>
                  <span>{topic.title}</span>
                </button>
              ))}
            </div>
            <p className="study-drawer-kicker">Outras disciplinas</p>
            <div className="study-drawer-topic-list">
              {grouped
                .filter((item) => item.id !== subject?.id)
                .map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      onOpenSubject?.(item.id);
                      onClose?.();
                    }}
                  >
                    <span>{item.name}</span>
                  </button>
                ))}
            </div>
          </DrawerSection>

          <DrawerSection id="study-drawer-journey" title="Jornada da disciplina">
            <TopicJourneyBar
              subject={subject}
              topics={subject?.items || []}
              currentTopicId={currentTopicId}
              done={done}
              topicStages={topicStages}
              performanceByTopic={performanceByTopic}
              onOpenTopic={(topicId, subjectId) => {
                onOpenTopic?.(topicId, subjectId);
                onClose?.();
              }}
              onOpenTrail={() => {
                onOpenTrail?.();
                onClose?.();
              }}
            />
          </DrawerSection>

          <DrawerSection id="study-drawer-cycle" title="Ciclo do tópico">
            <TopicCycleIndicator
              stage={stage}
              practiceCount={practiceCount}
              verificationCount={verificationCount}
              reviewIntervalDays={reviewIntervalDays}
            />
          </DrawerSection>

          <DrawerSection id="study-drawer-pomodoro" title="Pomodoro">
            <div id="study-drawer-pomodoro-slot" className="study-drawer-pomodoro" />
          </DrawerSection>

          <DrawerSection id="study-drawer-video" title="Videoaula complementar">
            {videoHref ? (
              <div className="study-drawer-video">
                <b>{lesson?.videoLabel || (lesson?.videoUrl ? 'Videoaula selecionada para este tópico' : 'Videoaula complementar')}</b>
                <small>
                  {lesson?.videoDescription ||
                    (lesson?.videoUrl
                      ? 'Aula complementar selecionada para este tópico.'
                      : 'Busca direcionada pelo nome da disciplina e do assunto. Confira se a aula corresponde ao edital.')}
                </small>
                <a href={videoHref} target="_blank" rel="noreferrer">
                  {videoActionLabel} <ExternalLink size={14} />
                </a>
              </div>
            ) : (
              <p className="muted">Não há videoaula vinculada a este tópico.</p>
            )}
          </DrawerSection>

          <DrawerSection id="study-drawer-shortcuts" title="Atalhos de teclado" defaultOpen={false}>
            <p className="study-drawer-shortcuts">{SHORTCUT_HINT}</p>
          </DrawerSection>

          <DrawerSection id="study-drawer-about" title="Sobre este tópico">
            <ul className="study-drawer-about">
              <li>{readingMinutes} min de leitura</li>
              <li>{sectionCount} seções</li>
              <li>{practiceQuestionCount} questões na prática</li>
              <li>{examWeight}</li>
            </ul>
            <div className="study-drawer-goal">
              <header>
                <b>Meta de foco hoje</b>
                <span>
                  {todayStudyMinutes} / {goalMinutes} min
                </span>
              </header>
              <div
                className="study-focus-track"
                role="progressbar"
                aria-label="Meta diária de foco"
                aria-valuemin={0}
                aria-valuemax={goalMinutes}
                aria-valuenow={Math.min(todayStudyMinutes, goalMinutes)}
              >
                <i style={{ width: focusPercent + '%' }} />
              </div>
            </div>
          </DrawerSection>

          <DrawerSection id="study-drawer-mark" title="Progresso">
            <button type="button" className="mark-btn" onClick={onToggleStudied}>
              {marked ? 'Desmarcar estudo' : 'Marcar como estudado'}
            </button>
          </DrawerSection>
        </div>
      </aside>
    </div>
  );
}
