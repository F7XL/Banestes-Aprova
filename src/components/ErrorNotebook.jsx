import React, { useEffect, useMemo, useState } from 'react';
import { filterErrorNotebookEntries } from '../lib/error-notebook.js';
import {
  buildDueErrorReviews,
  ensureErrorReviewSchedule,
  readErrorReviewSchedule,
  scheduleAfterRetry,
  upsertErrorReviewRecord,
} from '../lib/error-review-schedule.js';
import QuestionShortcutHint from './QuestionShortcutHint.jsx';
import QuizOptions from './QuizOptions.jsx';
import { useQuestionShortcuts } from '../hooks/useQuestionShortcuts.js';
import { toggleEliminatedOption } from '../lib/question-shortcuts.js';

const sourceLabels = { diagnostic: 'Diagnóstico', practice: 'Prática', mock: 'Simulado', review: 'Revisão' };
const difficultyLabels = { easy: 'Fácil', medium: 'Média', hard: 'Difícil' };

function RetryPanel({
  entry,
  answer,
  checked,
  eliminated,
  sequenceLabel,
  onSelect,
  onToggleEliminate,
  onSubmit,
  onReset,
  onClose,
  onPrev,
  onNext,
}) {
  useQuestionShortcuts({
    enabled: Boolean(entry?.retryable),
    optionCount: entry?.options?.length || 5,
    selectedIndex: Number.isInteger(answer) ? answer : null,
    locked: Boolean(checked),
    onSelect,
    onToggleEliminate,
    onConfirm: () => {
      if (!checked) onSubmit?.();
    },
    onPrev,
    onNext,
  });

  if (!entry?.retryable) return null;
  return <section className="resource-card" style={{ marginBottom: 18 }}>
    <div className="section-head">
      <div>
        <p className="eyebrow">{sequenceLabel ? 'REVISÃO EM SEQUÊNCIA' : 'REVISÃO ATIVA'}</p>
        <h2>{sequenceLabel || 'Refazer questão'}</h2>
      </div>
      <button className="text-btn" onClick={onClose}>Fechar</button>
    </div>
    <QuestionShortcutHint />
    <b>{entry.prompt}</b>
    <div style={{ marginTop: 12 }}>
      <QuizOptions
        name={'retry-' + entry.id}
        options={entry.options}
        selectedIndex={Number.isInteger(answer) ? answer : null}
        eliminated={eliminated}
        locked={Boolean(checked)}
        correctIndex={entry.correctIndex}
        onSelect={onSelect}
        onToggleEliminate={onToggleEliminate}
      />
    </div>
    {checked
      ? <><p><b>{answer === entry.correctIndex ? 'Resposta correta.' : 'Resposta incorreta.'}</b> {entry.explanation}</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="secondary" onClick={onReset}>Tentar novamente</button>
          {onNext && <button className="primary" onClick={onNext}>Próxima questão</button>}
        </div></>
      : <button className="primary" disabled={!Number.isInteger(answer)} onClick={onSubmit}>Conferir resposta</button>}
  </section>;
}

export default function ErrorNotebook({ entries = [], subjects = [], topics = [], userId = '', onRetry }) {
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('all');
  const [subjectId, setSubjectId] = useState('all');
  const [topicId, setTopicId] = useState('all');
  const [days, setDays] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [recurring, setRecurring] = useState(false);
  const [pendingSuccess, setPendingSuccess] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [eliminatedById, setEliminatedById] = useState({});
  const [schedule, setSchedule] = useState([]);
  const [sequenceIds, setSequenceIds] = useState([]);
  const [sequenceIndex, setSequenceIndex] = useState(0);

  const filtered = useMemo(
    () => filterErrorNotebookEntries(entries, { query, source, subjectId, topicId, days, difficulty, recurring, pendingSuccess }),
    [entries, query, source, subjectId, topicId, days, difficulty, recurring, pendingSuccess],
  );
  const recurringCount = useMemo(() => new Set(entries.filter((entry) => entry.recurrence > 1).map((entry) => entry.questionId || String(entry.prompt || '').trim().toLowerCase())).size, [entries]);
  const dueEntries = useMemo(() => buildDueErrorReviews(entries, schedule), [entries, schedule]);
  const availableTopics = topics.filter((topic) => subjectId === 'all' || topic.subject_id === subjectId);
  const sequenceActive = sequenceIds.length > 0;
  const active = sequenceActive
    ? entries.find((entry) => entry.id === sequenceIds[sequenceIndex])
    : (filtered.find((entry) => entry.id === activeId) || entries.find((entry) => entry.id === activeId));

  useEffect(() => {
    if (!userId) {
      setSchedule([]);
      return undefined;
    }
    let cancelled = false;
    ensureErrorReviewSchedule(localStorage, userId, entries).then((rows) => {
      if (!cancelled) setSchedule(rows);
    }).catch(() => {
      if (!cancelled) setSchedule(readErrorReviewSchedule(localStorage, userId));
    });
    return () => { cancelled = true; };
  }, [userId, entries]);

  const openRetry = (entry) => {
    setSequenceIds([]);
    setActiveId(entry.id);
    setAnswers((current) => ({ ...current, [entry.id]: undefined }));
    setChecked((current) => ({ ...current, [entry.id]: false }));
    setEliminatedById((current) => ({ ...current, [entry.id]: [] }));
  };

  const startSequence = () => {
    const ids = dueEntries.map((entry) => entry.id);
    if (!ids.length) return;
    setSequenceIds(ids);
    setSequenceIndex(0);
    setActiveId(ids[0]);
    setAnswers({});
    setChecked({});
    setEliminatedById({});
  };

  const submitRetry = async (entry) => {
    const choice = answers[entry.id];
    if (!Number.isInteger(choice) || choice < 0 || choice > 4 || checked[entry.id]) return;
    setChecked((current) => ({ ...current, [entry.id]: true }));
    onRetry?.(entry, choice);
    if (!userId || !entry.questionId) return;
    const previous = schedule.find((row) => String(row.questionId) === String(entry.questionId)) || null;
    const record = scheduleAfterRetry({
      userId,
      questionId: entry.questionId,
      isCorrect: choice === entry.correctIndex,
      previous,
    });
    const saved = await upsertErrorReviewRecord(localStorage, userId, record);
    if (saved.ok) setSchedule(saved.records);
  };

  const goSequence = (delta) => {
    if (!sequenceActive) return;
    const nextIndex = Math.max(0, Math.min(sequenceIds.length - 1, sequenceIndex + delta));
    setSequenceIndex(nextIndex);
    setActiveId(sequenceIds[nextIndex]);
  };

  return <div className="error-notebook">
    <div className="page-heading"><p className="eyebrow">APRENDIZAGEM CONTÍNUA</p><h1>Caderno de erros</h1><p>Reúna questões erradas de diagnósticos, práticas e simulados. O diagnóstico é formativo e não altera sua pontuação.</p></div>
    <section className="stats">
      <div className="stat"><span>Erros registrados</span><b>{entries.length}</b><small>histórico disponível</small></div>
      <div className="stat"><span>Questões reincidentes</span><b>{recurringCount}</b><small>mais de uma ocorrência</small></div>
      <div className="stat"><span>Para refazer hoje</span><b>{dueEntries.length}</b><small>revisões vencidas</small></div>
      <div className="stat"><span>Questões para refazer</span><b>{entries.filter((entry) => entry.retryable).length}</b><small>com alternativas disponíveis</small></div>
    </section>
    <section className="resource-card" style={{ marginBottom: 18 }}>
      <div className="section-head"><div><p className="eyebrow">REVISÃO ESPAÇADA</p><h2>Para refazer hoje</h2></div><span className="pill">{dueEntries.length} vencidas</span></div>
      <p className="muted">Cada erro entra na fila e volta em 1, 3, 7 ou 14 dias, conforme os acertos consecutivos ao refazer.</p>
      {dueEntries.length
        ? <><div style={{ display: 'grid', gap: 8, margin: '12px 0' }}>{dueEntries.slice(0, 5).map((entry) => <article key={entry.id} style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}><b>{entry.topicTitle || 'Assunto não identificado'}</b><p style={{ margin: '6px 0 0' }}>{entry.prompt}</p></article>)}</div>
          <button className="primary" onClick={startSequence}>Revisar em sequência</button></>
        : <p className="muted">Nenhuma questão vencida para hoje. Os erros novos aparecem aqui e voltam depois de cada tentativa.</p>}
    </section>
    <section className="resource-card" style={{ marginBottom: 18 }}>
      <div className="section-head"><div><p className="eyebrow">LOCALIZAR ERROS</p><h2>Filtros do caderno</h2></div><span className="pill">{filtered.length} resultados</span></div>
      <div className="resource-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
        <label className="stat">Buscar<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Enunciado, assunto..." /></label>
        <label className="stat">Origem<select value={source} onChange={(event) => setSource(event.target.value)}><option value="all">Todas</option><option value="diagnostic">Diagnóstico</option><option value="practice">Prática</option><option value="mock">Simulado</option><option value="review">Revisão</option></select></label>
        <label className="stat">Disciplina<select value={subjectId} onChange={(event) => { setSubjectId(event.target.value); setTopicId('all'); }}><option value="all">Todas</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
        <label className="stat">Tópico<select value={topicId} onChange={(event) => setTopicId(event.target.value)}><option value="all">Todos</option>{availableTopics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</select></label>
        <label className="stat">Período<select value={days} onChange={(event) => setDays(event.target.value)}><option value="all">Todo o histórico</option><option value="7">Últimos 7 dias</option><option value="30">Últimos 30 dias</option><option value="90">Últimos 90 dias</option></select></label>
        <label className="stat">Dificuldade<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="all">Todas</option><option value="easy">Fácil</option><option value="medium">Média</option><option value="hard">Difícil</option></select></label>
        <label className="stat">Reincidentes<select value={recurring ? 'yes' : 'all'} onChange={(event) => setRecurring(event.target.value === 'yes')}><option value="all">Todos os erros</option><option value="yes">Somente reincidentes</option></select></label>
        <label className="stat">Acerto posterior<select value={pendingSuccess ? 'pending' : 'all'} onChange={(event) => setPendingSuccess(event.target.value === 'pending')}><option value="all">Todo o histórico</option><option value="pending">Ainda não refeitas com acerto</option></select></label>
      </div>
    </section>
    {active?.retryable && <RetryPanel
      entry={active}
      answer={answers[active.id]}
      checked={checked[active.id]}
      eliminated={eliminatedById[active.id] || []}
      sequenceLabel={sequenceActive ? `Questão ${sequenceIndex + 1} de ${sequenceIds.length}` : ''}
      onSelect={(optionIndex) => {
        setAnswers((current) => ({ ...current, [active.id]: optionIndex }));
        setEliminatedById((current) => ({ ...current, [active.id]: (current[active.id] || []).filter((index) => index !== optionIndex) }));
      }}
      onToggleEliminate={(optionIndex) => {
        setEliminatedById((current) => ({ ...current, [active.id]: toggleEliminatedOption(current[active.id] || [], optionIndex) }));
        if (answers[active.id] === optionIndex) setAnswers((current) => ({ ...current, [active.id]: undefined }));
      }}
      onSubmit={() => submitRetry(active)}
      onReset={() => { setAnswers((current) => ({ ...current, [active.id]: undefined })); setChecked((current) => ({ ...current, [active.id]: false })); }}
      onClose={() => { setActiveId(null); setSequenceIds([]); }}
      onPrev={sequenceActive ? () => goSequence(-1) : undefined}
      onNext={sequenceActive ? () => goSequence(1) : undefined}
    />}
    <section className="resource-card"><div className="section-head"><div><p className="eyebrow">HISTÓRICO INDIVIDUAL</p><h2>Questões que precisam de reforço</h2></div></div>
      {filtered.length ? <div style={{ display: 'grid', gap: 10 }}>{filtered.map((entry) => <article key={entry.id} style={{ padding: 13, border: '1px solid #e2e8f0', borderRadius: 10, display: 'grid', gap: 7 }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}><b>{entry.topicTitle || 'Assunto não identificado'}</b><span className="pill">{sourceLabels[entry.source] || 'Prática'} · {difficultyLabels[entry.difficulty] || 'Média'} · {entry.recurrence} {entry.recurrence === 1 ? 'ocorrência' : 'ocorrências'}{entry.retriedSuccessfully ? ' · já refeita com acerto' : ''}</span></div><p style={{ margin: 0 }}>{entry.prompt}</p><small className="muted">{entry.subjectName || 'Disciplina não identificada'} · {entry.date ? new Date(entry.date).toLocaleString('pt-BR') : 'Data não disponível'} · {entry.selectedIndex == null ? 'Sem resposta' : 'Resposta: ' + String.fromCharCode(65 + entry.selectedIndex)}{entry.correctIndex == null ? '' : ' · Gabarito: ' + String.fromCharCode(65 + entry.correctIndex)}</small>{entry.legacy && <small className="muted">Resposta registrada: {entry.selectedAnswer || 'Sem resposta'} · Gabarito: {entry.correctAnswer || 'não disponível'}</small>}{entry.explanation && <p className="muted" style={{ margin: 0 }}>{entry.explanation}</p>}{entry.retryable && <button className="secondary" style={{ justifySelf: 'start' }} onClick={() => openRetry(entry)}>Refazer questão</button>}{entry.legacy && <small className="muted">Registro histórico antigo: as alternativas originais não estão disponíveis para refazer.</small>}</article>)}</div> : <p className="muted">Nenhum erro corresponde aos filtros. Quando você responder questões e errar, elas aparecerão aqui.</p>}
    </section>
  </div>;
}
