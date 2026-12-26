import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle, ExternalLink, List, Play, Search } from 'lucide-react';
import { splitTopicQuiz, normalizeTopicStudyStage } from '../lib/study-sequence.js';
import { buildAdaptiveLearningPlan, selectAdaptiveQuestions } from '../lib/adaptive-learning.js';
import { rankLessonSections } from '../lib/targeted-theory.js';
import { selectReviewQuestions } from '../lib/study-cycle.js';
import TopicQuizQuestions from '../components/TopicQuizQuestions.jsx';
import VerticalizedEdital from '../components/VerticalizedEdital.jsx';
import TopicJourneyBar from '../components/TopicJourneyBar.jsx';
import TopicCycleIndicator from '../components/TopicCycleIndicator.jsx';
import StudyDrawer from '../components/StudyDrawer.jsx';
import TriloraSymbol from '../components/TriloraSymbol.jsx';
import {
  estimateReadingMinutes,
  extractLessonContrast,
  findOpenStudyTopic,
  studyAreaMode,
} from '../lib/study-area.js';

function sectionHeading(part) {
  return String(part.title || '').replace(/^\d+[.)]\s/, '');
}

function sectionAnchor(part) {
  return `study-section-${part.index}`;
}

function lessonVideoHref(lesson, videoQuery) {
  if (lesson?.videoUrl) return lesson.videoUrl;
  if (videoQuery) return 'https://www.youtube.com/results?search_query=' + videoQuery;
  return null;
}

function isSearchVideoHref(href) {
  return Boolean(href && href.includes('youtube.com/results?search_query='));
}

const THEORY_CYCLE_STEPS = [
  { id: 'theory', label: 'Teoria' },
  { id: 'practice', label: 'Prática' },
  { id: 'verification', label: 'Verificação' },
  { id: 'review', label: 'Revisão' },
];

const FONT_SIZE_CYCLE = ['small', 'normal', 'large'];

export default function SubjectsPage({
  completed,
  cycleState,
  closeStudyTopic,
  dailyGoalMinutes = 120,
  done,
  expanded,
  finishTopicQuiz,
  grouped,
  lessonModules,
  mark,
  masteryMap,
  openStudyTopic,
  performanceAttempts,
  planTopicFilter,
  preferences,
  query,
  quizAnswers,
  quizResults,
  selected,
  setPage,
  setPlanTopicFilter,
  setQuery,
  setQuizAnswers,
  setQuizResults,
  setExpanded,
  setSelected,
  setStudyDrawerOpen,
  setTopicStage,
  studyCycle,
  studyDrawerOpen = false,
  todayStudyMinutes = 0,
  updatePreferences,
  toggleExclusiveExpanded,
  topicQuestions,
  topicStages,
  topics,
  total,
}) {
  const openTopic = findOpenStudyTopic(expanded, topics);
  const openSubject = openTopic ? grouped.find((subject) => subject.id === openTopic.subject_id) : null;
  const [activeSection, setActiveSection] = useState(null);

  const catalog = (
    <>
      <div className="page-heading">
        <p className="eyebrow">CONTEÚDO PROGRAMÁTICO</p>
        <h1>Área de Estudos</h1>
        <p>Escolha um tópico para abrir a teoria, a jornada da disciplina e o ciclo de aprendizagem.</p>
      </div>
      <VerticalizedEdital grouped={grouped} done={done} studyCycle={studyCycle} onOpenTopic={openStudyTopic}/>
      <div className="searchbox">
        <Search size={17} />
        <input placeholder="Buscar disciplina ou tópico…" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="plan-topic-filters">
        <label className="plan-topic-status">
          <span>Status</span>
          <select value={planTopicFilter} onChange={(event) => setPlanTopicFilter(event.target.value)}>
            <option value="all">Todos os assuntos</option>
            <option value="pending">Somente pendentes</option>
            <option value="completed">Somente concluídos</option>
          </select>
        </label>
      </div>
      <div className="plan-topic-results">
        <b>
          {topics.filter((topic) => {
            const status = done[topic.id] ? 'completed' : 'pending';
            return planTopicFilter === 'all' || status === planTopicFilter;
          }).length}{' '}
          de {total} tópicos
        </b>
        <span>
          {completed} concluídos · {total - completed} pendentes
        </span>
      </div>
      <div className="subject-list">
        {grouped.map((subject, index) => {
          const visibleItems = subject.items.filter((topic) => {
            const matchesQuery = !query || subject.name.toLowerCase().includes(query.toLowerCase()) || topic.title.toLowerCase().includes(query.toLowerCase());
            const status = done[topic.id] ? 'completed' : 'pending';
            return matchesQuery && (planTopicFilter === 'all' || status === planTopicFilter);
          });
          if (!visibleItems.length) return null;
          return (
            <section className={'subject-panel ' + (selected === subject.id ? 'selected' : '')} key={subject.id}>
              <button
                className="subject-panel-head"
                onClick={() => {
                  setSelected(subject.id);
                  toggleExclusiveExpanded(subject.id);
                }}
              >
                <div className="subject-index">{String(index + 1).padStart(2, '0')}</div>
                <div className="subject-title">
                  <b>{subject.name}</b>
                  <small>
                    {subject.description} · {subject.items.length} tópicos · {subject.items.filter((topic) => done[topic.id]).length} concluídos
                  </small>
                </div>
                <div className="panel-progress">
                  {visibleItems.filter((topic) => done[topic.id]).length}/{visibleItems.length}
                </div>
                {expanded[subject.id] ? <ChevronDown /> : <ChevronRight />}
              </button>
              {expanded[subject.id] && (
                <div className="topic-list">
                  {visibleItems.map((topic) => (
                    <article className="topic" key={topic.id}>
                      <button className="topic-toggle" onClick={() => openStudyTopic(topic.id, subject.id)}>
                        <span
                          className="topic-check"
                          onClick={(event) => {
                            event.stopPropagation();
                            mark(topic.id);
                          }}
                        >
                          {done[topic.id] ? <CheckCircle2 className="done" /> : <Circle />}
                        </span>
                        <span className="topic-name">{topic.title}</span>
                        <span className="topic-action">
                          Abrir teoria <ChevronRight size={15} />
                        </span>
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
      <p className="hint">Cada tópico possui explicação diretamente no site, exemplo, questões de fixação e acesso a videoaulas complementares. A apostila é usada como referência de conteúdo, não como visualizador.</p>
    </>
  );

  if (!openTopic || !openSubject) return catalog;

  if (!lessonModules?.lesson || !lessonModules?.quiz || lessonModules.subjectKey !== openSubject.name) {
    return (
      <div className="study-workspace">
        <p className="muted" role="status">Carregando conteúdo e questões do tópico...</p>
      </div>
    );
  }

  const subjectLessonData = lessonModules.subject?.resolveLessonData?.(openSubject.name, openTopic.title) || {};
  const lesson = lessonModules.lesson.getLesson(openSubject.name, openTopic, subjectLessonData);
  const stored = topicQuestions.filter((question) => question.topic_id === openTopic.id);
  const quiz = (stored.length
    ? stored.map((question) => ({
        id: question.id,
        text: question.prompt,
        options: question.options,
        correct: 'ABCDE'.indexOf(question.correct_option),
        explanation: question.explanation || '',
        optionExplanations: question.option_explanations,
        sourceReference: question.source_reference,
        difficulty: question.difficulty,
      }))
    : lessonModules.quiz.getQuiz(openSubject.name, openTopic)
  ).map((question) => ({ ...question, difficulty: ['easy', 'medium', 'hard'].includes(question.difficulty) ? question.difficulty : 'medium' }));
  const t = openTopic;
  const stage = normalizeTopicStudyStage(topicStages[t.id]);
  const quizParts = splitTopicQuiz(quiz);
  const diagnosticAnswers = quizAnswers[t.id + ':diagnostic'] || {};
  const topicMastery = masteryMap.topics.find((item) => item.topicId === openTopic.id);
  const adaptivePlan = buildAdaptiveLearningPlan({ diagnosticQuestions: quizParts.diagnostic, diagnosticAnswers, mastery: topicMastery });
  const activeQuiz = stage === 'diagnostic'
    ? quizParts.diagnostic
    : stage === 'practice'
      ? selectAdaptiveQuestions(quizParts.practice,adaptivePlan.practiceDifficulty)
      : stage === 'verification'
        ? selectAdaptiveQuestions(quizParts.verification,adaptivePlan.verificationDifficulty)
        : stage === 'review'
          ? selectReviewQuestions(quiz,performanceAttempts,t.id,Math.min(5,quiz.length))
          : [];
  const diagnosticFocus = rankLessonSections(lesson, quizParts.diagnostic, diagnosticAnswers);
  const recommendedSectionCount = adaptivePlan.theoryDepth === 'basic' ? 5 : adaptivePlan.theoryDepth === 'advanced' ? 3 : 4;
  const primaryTheorySections = diagnosticFocus.sections.slice(0, recommendedSectionCount);
  const additionalTheorySections = diagnosticFocus.sections.slice(recommendedSectionCount);
  const stageKey = t.id + ':' + stage;
  const answers = quizAnswers[stageKey] || {};
  const result = quizResults[stageKey];
  const videoQuery = encodeURIComponent('' + openSubject.name + ' ' + openTopic.title + ' aula concurso FCC');
  const mode = studyAreaMode(stage);
  const contrast = extractLessonContrast(lesson);
  const readingMinutes = estimateReadingMinutes(lesson);
  const examWeight = openSubject.exam_block === 'general' ? 'Conhecimentos gerais' : 'Conhecimentos específicos';
  const goalMinutes = Math.max(1, Number(dailyGoalMinutes) || 120);
  const focusPercent = Math.min(100, Math.round((Number(todayStudyMinutes) || 0) / goalMinutes * 100));

  const practiceBlock = (
    <div className="lesson-quiz">
      <div className="quiz-heading">
        <div>
          <span className="lesson-kicker">{stage === 'review' ? 'REVISÃO ESPAÇADA' : stage === 'verification' ? 'ETAPA 3 · VERIFICAÇÃO' : 'ETAPA 2 · PRÁTICA'}</span>
          <h4>{stage === 'review' ? 'Recupere o conteúdo sem consultar a teoria' : stage === 'verification' ? 'Verifique o que conseguiu aprender' : 'Pratique o que acabou de estudar'}</h4>
          <p>
            {stage === 'review'
              ? 'A revisão seleciona primeiro questões que você ainda não respondeu. Se o banco estiver esgotado, prioriza as questões respondidas há mais tempo.'
              : stage === 'verification'
                ? 'Esta rodada usa outro conjunto de questões para verificar a consolidação do conteúdo.'
                : 'Responda às questões para fixar os conceitos estudados. A dificuldade das próximas atividades será ajustada conforme seu desempenho.'}
          </p>
          {stored.length > 0 && <small className="muted">Banco da plataforma · questões autorais identificadas como tal.</small>}
        </div>
        <span className="quiz-count">{activeQuiz.length} questões</span>
      </div>
      {activeQuiz.length ? (
        <TopicQuizQuestions
          questions={activeQuiz}
          answers={answers}
          result={result}
          namePrefix={'quiz-' + t.id + '-' + stage}
          onSelect={(qi, oi) =>
            setQuizAnswers((previous) => {
              const next = { ...(previous[stageKey] || {}) };
              if (Number.isInteger(oi)) next[qi] = oi;
              else delete next[qi];
              return { ...previous, [stageKey]: next };
            })
          }
          onConfirm={() => finishTopicQuiz(t, activeQuiz, answers, stage)}
        />
      ) : (
        <p className="muted">
          {stage === 'diagnostic'
            ? 'Não há questões cadastradas para o diagnóstico. Você pode seguir para a teoria.'
            : stage === 'practice'
              ? 'Não há questões de fixação disponíveis neste tópico. Você pode concluir o ciclo após ler a teoria.'
              : stage === 'review'
                ? 'Não há questões disponíveis para esta revisão. Retome o conteúdo antes de tentar novamente.'
                : 'Não há questões adicionais cadastradas para esta etapa.'}
        </p>
      )}
      <div className="quiz-actions">
        {result ? (
          <>
            <b className="quiz-score">
              Resultado: {result.score}/{activeQuiz.length} acertos
            </b>
            {stage === 'diagnostic' ? (
              <button className="primary" onClick={() => setTopicStage(t.id, 'theory')}>
                Ver teoria direcionada <ChevronRight size={15} />
              </button>
            ) : stage === 'practice' && quizParts.verification.length ? (
              <button className="primary" onClick={() => setTopicStage(t.id,'verification')}>
                Iniciar verificação <ChevronRight size={15} />
              </button>
            ) : stage === 'practice' || stage === 'verification' ? (
              <button className="primary" onClick={() => setTopicStage(t.id,'complete')}>
                Concluir ciclo de aprendizagem <ChevronRight size={15} />
              </button>
            ) : stage === 'review' ? (
              <>
                <span className="quiz-score">
                  Próxima revisão em {cycleState.scheduleByTopic?.[t.id]?.intervalDays || 1}{' '}
                  {(cycleState.scheduleByTopic?.[t.id]?.intervalDays || 1) === 1 ? 'dia' : 'dias'}
                </span>
                <button className="primary" onClick={() => setTopicStage(t.id,'complete')}>
                  Concluir revisão <ChevronRight size={15} />
                </button>
              </>
            ) : (
              <button
                className="secondary"
                onClick={() => {
                  setQuizAnswers((previous) => ({ ...previous, [stageKey]: {} }));
                  setQuizResults((previous) => ({ ...previous, [stageKey]: null }));
                }}
              >
                Refazer esta etapa
              </button>
            )}
          </>
        ) : stage === 'diagnostic' && !activeQuiz.length ? (
          <button className="primary" onClick={() => setTopicStage(t.id, 'theory')}>
            Continuar para teoria
          </button>
        ) : !activeQuiz.length&&(stage==='practice'||stage==='verification') ? (
          <button className="primary" onClick={() => setTopicStage(t.id,'complete')}>
            Concluir ciclo de aprendizagem
          </button>
        ) : stage === 'diagnostic' ? (
          <button className="primary" disabled={Object.keys(answers).length !== activeQuiz.length} onClick={() => finishTopicQuiz(t, activeQuiz, answers, stage)}>
            Corrigir diagnóstico
          </button>
        ) : (
          <button className="primary" disabled={Object.keys(answers).length !== activeQuiz.length} onClick={() => finishTopicQuiz(t, activeQuiz, answers, stage)}>
            {stage === 'verification' ? 'Corrigir verificação' : stage === 'review' ? 'Corrigir revisão' : 'Corrigir prática adaptativa'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <StudyTopicView
      activeSection={activeSection}
      additionalTheorySections={additionalTheorySections}
      closeStudyTopic={closeStudyTopic}
      contrast={contrast}
      diagnosticFocus={diagnosticFocus}
      done={done}
      examWeight={examWeight}
      focusPercent={focusPercent}
      goalMinutes={goalMinutes}
      lesson={lesson}
      grouped={grouped}
      mark={mark}
      mode={mode}
      onOpenTrail={() => setPage?.('plan')}
      onOpenSubject={(subjectId) => {
        setSelected?.(subjectId);
        setPage?.('subjects');
        setExpanded?.({ [subjectId]: true });
        setStudyDrawerOpen?.(false);
      }}
      openStudyTopic={openStudyTopic}
      openSubject={openSubject}
      openTopic={openTopic}
      practiceBlock={practiceBlock}
      practiceCount={quizParts.practice.length}
      preferences={preferences}
      primaryTheorySections={primaryTheorySections}
      quizParts={quizParts}
      readingMinutes={readingMinutes}
      reviewIntervalDays={cycleState.scheduleByTopic?.[t.id]?.intervalDays || 1}
      setActiveSection={setActiveSection}
      setStudyDrawerOpen={setStudyDrawerOpen}
      setTopicStage={setTopicStage}
      stage={stage}
      studyCycle={studyCycle}
      studyDrawerOpen={studyDrawerOpen}
      todayStudyMinutes={todayStudyMinutes}
      topicStages={topicStages}
      updatePreferences={updatePreferences}
      verificationCount={quizParts.verification.length}
      videoQuery={videoQuery}
    />
  );
}

function StudyTopicView({
  activeSection,
  additionalTheorySections,
  closeStudyTopic,
  contrast,
  diagnosticFocus,
  done,
  examWeight,
  focusPercent,
  goalMinutes,
  grouped = [],
  lesson,
  mark,
  mode,
  onOpenTrail,
  onOpenSubject,
  openStudyTopic,
  openSubject,
  openTopic,
  practiceBlock,
  practiceCount,
  preferences,
  primaryTheorySections,
  quizParts,
  readingMinutes,
  reviewIntervalDays,
  setActiveSection,
  setStudyDrawerOpen,
  setTopicStage,
  stage,
  studyCycle,
  studyDrawerOpen = false,
  todayStudyMinutes,
  topicStages,
  updatePreferences,
  verificationCount,
  videoQuery,
}) {
  const tocSections = useMemo(() => [...primaryTheorySections, ...additionalTheorySections], [primaryTheorySections, additionalTheorySections]);
  const drawerTriggerRef = useRef(null);
  const videoHref = lessonVideoHref(lesson, videoQuery);
  const videoIsSearch = isSearchVideoHref(videoHref);
  const neighborIndex = (openSubject?.items || []).findIndex((topic) => topic.id === openTopic.id);
  const previousTopic = neighborIndex > 0 ? openSubject.items[neighborIndex - 1] : null;
  const nextTopic = neighborIndex >= 0 ? openSubject.items[neighborIndex + 1] : null;
  const currentCycleId = stage === 'complete' ? 'review' : stage === 'practice' || stage === 'verification' || stage === 'review' ? stage : 'theory';

  useEffect(() => {
    if (mode !== 'theory' || typeof IntersectionObserver === 'undefined') return undefined;
    const nodes = tocSections.map((part) => document.getElementById(sectionAnchor(part))).filter(Boolean);
    if (!nodes.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0.2, 0.5, 0.8] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [mode, tocSections, setActiveSection]);

  const scrollToSection = (part) => {
    const reduceMotion = preferences?.reduceMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    document.getElementById(sectionAnchor(part))?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const cycleFontSize = () => {
    updatePreferences?.((current) => {
      const index = FONT_SIZE_CYCLE.indexOf(current.fontSize);
      const next = FONT_SIZE_CYCLE[(index + 1) % FONT_SIZE_CYCLE.length];
      return { ...current, fontSize: next };
    });
  };

  const drawer = (
    <StudyDrawer
      open={studyDrawerOpen}
      onClose={() => setStudyDrawerOpen?.(false)}
      triggerRef={drawerTriggerRef}
      tocSections={tocSections}
      activeSection={activeSection}
      onSelectSection={scrollToSection}
      sectionHeading={sectionHeading}
      sectionAnchor={sectionAnchor}
      subject={openSubject}
      grouped={grouped}
      done={done}
      currentTopicId={openTopic.id}
      onOpenTopic={openStudyTopic}
      onOpenSubject={onOpenSubject}
      topicStages={topicStages}
      performanceByTopic={studyCycle?.performanceByTopic || {}}
      onOpenTrail={onOpenTrail}
      stage={stage}
      practiceCount={practiceCount}
      verificationCount={verificationCount}
      reviewIntervalDays={reviewIntervalDays}
      lesson={lesson}
      videoHref={videoHref}
      videoActionLabel={videoIsSearch || !lesson.videoUrl ? 'Buscar videoaula' : 'Abrir videoaula'}
      readingMinutes={readingMinutes}
      sectionCount={tocSections.length}
      practiceQuestionCount={practiceCount}
      examWeight={examWeight}
      todayStudyMinutes={todayStudyMinutes}
      goalMinutes={goalMinutes}
      focusPercent={focusPercent}
      marked={Boolean(done[openTopic.id])}
      onToggleStudied={() => mark(openTopic.id)}
    />
  );

  if (mode === 'theory' && stage !== 'diagnostic') {
    return (
      <div className="study-zen">
        <header className="study-zen-bar">
          <div className="study-zen-bar-left">
            <TriloraSymbol className="study-zen-logo" size={24} title="Trilora" />
            <button type="button" className="study-zen-back" onClick={closeStudyTopic}>
              <ArrowLeft size={16} />
              <span>Voltar</span>
            </button>
            <span className="study-zen-topic">{openTopic.title}</span>
          </div>
          <ol className="study-zen-steps" aria-label="Etapas do ciclo">
            {THEORY_CYCLE_STEPS.map((step, index) => (
              <li key={step.id} className={step.id === currentCycleId ? 'is-current' : ''}>
                {index > 0 && <span className="study-zen-steps-sep" aria-hidden="true">·</span>}
                <span>{step.label}</span>
              </li>
            ))}
          </ol>
          <div className="study-zen-bar-right">
            <button
              type="button"
              className="study-zen-aa"
              aria-label="Tamanho da fonte"
              title="Tamanho da fonte"
              onClick={cycleFontSize}
            >
              Aa
            </button>
            <button
              ref={drawerTriggerRef}
              type="button"
              className="study-zen-index"
              aria-expanded={studyDrawerOpen}
              aria-haspopup="dialog"
              onClick={() => setStudyDrawerOpen?.(true)}
            >
              <List size={16} />
              Índice
            </button>
          </div>
        </header>
        <article className="study-reader study-zen-reader">
          <p className="study-reader-kicker">TEORIA · {openSubject.name}</p>
          <h1 className="lesson-title">{lesson.title}</h1>
          <p className="lesson-intro">{lesson.intro}</p>
          <div className="lesson-sections">
            {diagnosticFocus.missedCount > 0 && (
              <div className="lesson-focus-note">
                <b>Teoria direcionada pelos seus erros</b>
                <p>Você errou {diagnosticFocus.missedCount} questão(ões) no diagnóstico. Os tópicos com maior relação com essas questões aparecem primeiro. Todo o conteúdo continua disponível abaixo.</p>
              </div>
            )}
            {primaryTheorySections.map((part) => (
              <section className="lesson-section" id={sectionAnchor(part)} key={part.index}>
                <h2>
                  <span>{String(part.index + 1).padStart(2, '0')}</span>
                  {sectionHeading(part)}
                  {part.score > 0 && <span className="lesson-focus-tag">Prioridade pelos erros</span>}
                </h2>
                <p>{part.content}</p>
              </section>
            ))}
            {additionalTheorySections.length > 0 && (
              <details className="lesson-extra-sections">
                <summary>Ver os outros {additionalTheorySections.length} tópicos da teoria</summary>
                {additionalTheorySections.map((part) => (
                  <section className="lesson-section" id={sectionAnchor(part)} key={part.index}>
                    <h2>
                      <span>{String(part.index + 1).padStart(2, '0')}</span>
                      {sectionHeading(part)}
                    </h2>
                    <p>{part.content}</p>
                  </section>
                ))}
              </details>
            )}
          </div>
          <div className="lesson-example">
            <b>EXEMPLO PRÁTICO</b>
            <p>{lesson.example}</p>
          </div>
          {contrast && (
            <div className="lesson-contrast">
              <b>CERTO E ERRADO</b>
              <p>
                <span className="lesson-contrast-right">{contrast.right}</span>
                <span className="lesson-contrast-wrong">{contrast.wrong}</span>
              </p>
            </div>
          )}
          {stage === 'complete' && (
            <section className="lesson-focus-note">
              <b>Ciclo de aprendizagem concluído</b>
              <p>Você concluiu as etapas de aprendizagem disponíveis para este tópico.</p>
            </section>
          )}
          {stage === 'theory' && (
            <section className="study-finish-block">
              <h2>Terminou a leitura?</h2>
              {lesson.videoLabel && videoHref && (
                <p className="study-finish-support">Videoaula complementar: {lesson.videoLabel}</p>
              )}
              <div className="study-finish-actions">
                {videoHref && (
                  <a className="study-video-btn" href={videoHref} target="_blank" rel="noreferrer">
                    {videoIsSearch ? <ExternalLink size={16} /> : <Play size={16} />}
                    {videoIsSearch ? 'Buscar videoaula' : 'Assistir videoaula'}
                  </a>
                )}
                <button
                  className="primary"
                  type="button"
                  onClick={() => setTopicStage(openTopic.id, quizParts.practice.length ? 'practice' : 'complete')}
                >
                  {quizParts.practice.length ? 'Resolver questões deste tópico →' : 'Concluir ciclo de aprendizagem'}
                </button>
              </div>
            </section>
          )}
          <nav className="study-zen-pager" aria-label="Tópicos vizinhos">
            <button
              type="button"
              className="study-zen-pager-link"
              disabled={!previousTopic}
              onClick={() => previousTopic && openStudyTopic(previousTopic.id, openSubject.id)}
            >
              <ChevronLeft size={16} /> Tópico anterior
            </button>
            <button
              type="button"
              className="study-zen-pager-link"
              disabled={!nextTopic}
              onClick={() => nextTopic && openStudyTopic(nextTopic.id, openSubject.id)}
            >
              Próximo tópico <ChevronRight size={16} />
            </button>
          </nav>
        </article>
        {drawer}
      </div>
    );
  }

  return (
    <div className="study-workspace">
      <div className="study-workspace-toolbar">
        <button type="button" className="text-btn" onClick={closeStudyTopic}>
          Voltar ao catálogo
        </button>
      </div>
      <TopicJourneyBar
        subject={openSubject}
        topics={openSubject.items}
        currentTopicId={openTopic.id}
        done={done}
        topicStages={topicStages}
        performanceByTopic={studyCycle?.performanceByTopic || {}}
        onOpenTopic={openStudyTopic}
        onOpenTrail={onOpenTrail}
      />
      {stage === 'diagnostic' && practiceBlock}
      {mode === 'questions' && (
        <div className="study-questions-layout">
          <TopicCycleIndicator
            stage={stage}
            practiceCount={practiceCount}
            verificationCount={verificationCount}
            reviewIntervalDays={reviewIntervalDays}
          />
          {practiceBlock}
        </div>
      )}
    </div>
  );
}
