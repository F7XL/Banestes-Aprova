import React, { useMemo, useState } from 'react';
import { filterErrorNotebookEntries } from '../lib/error-notebook.js';

const sourceLabels = { diagnostic: 'Diagnóstico', practice: 'Prática', mock: 'Simulado', review: 'Revisão' };

export default function ErrorNotebook({ entries = [], subjects = [], topics = [], onRetry }) {
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('all');
  const [subjectId, setSubjectId] = useState('all');
  const [topicId, setTopicId] = useState('all');
  const [days, setDays] = useState('all');
  const [activeId, setActiveId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const filtered = useMemo(() => filterErrorNotebookEntries(entries, { query, source, subjectId, topicId, days }), [entries, query, source, subjectId, topicId, days]);
  const recurringCount = useMemo(() => new Set(entries.filter((entry) => entry.recurrence > 1).map((entry) => entry.questionId || String(entry.prompt || '').trim().toLowerCase())).size, [entries]);
  const availableTopics = topics.filter((topic) => subjectId === 'all' || topic.subject_id === subjectId);
  const active = filtered.find((entry) => entry.id === activeId) || entries.find((entry) => entry.id === activeId);
  const submitRetry = (entry) => {
    const choice = answers[entry.id];
    if (!Number.isInteger(choice) || choice < 0 || choice > 4 || checked[entry.id]) return;
    setChecked((current) => ({ ...current, [entry.id]: true }));
    onRetry?.(entry, choice);
  };
  return <div className="error-notebook">
    <div className="page-heading"><p className="eyebrow">APRENDIZAGEM CONTÍNUA</p><h1>Caderno de erros</h1><p>Reúna questões erradas de diagnósticos, práticas e simulados. O diagnóstico é formativo e não altera sua pontuação.</p></div>
    <section className="stats">
      <div className="stat"><span>Erros registrados</span><b>{entries.length}</b><small>histórico disponível</small></div>
      <div className="stat"><span>Questões reincidentes</span><b>{recurringCount}</b><small>mais de uma ocorrência</small></div>
      <div className="stat"><span>Questões para refazer</span><b>{entries.filter((entry) => entry.retryable).length}</b><small>com alternativas disponíveis</small></div>
    </section>
    <section className="resource-card" style={{ marginBottom: 18 }}>
      <div className="section-head"><div><p className="eyebrow">LOCALIZAR ERROS</p><h2>Filtros do caderno</h2></div><span className="pill">{filtered.length} resultados</span></div>
      <div className="resource-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
        <label className="stat">Buscar<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Enunciado, assunto..." /></label>
        <label className="stat">Origem<select value={source} onChange={(event) => setSource(event.target.value)}><option value="all">Todas</option><option value="diagnostic">Diagnóstico</option><option value="practice">Prática</option><option value="mock">Simulado</option><option value="review">Revisão</option></select></label>
        <label className="stat">Disciplina<select value={subjectId} onChange={(event) => { setSubjectId(event.target.value); setTopicId('all'); }}><option value="all">Todas</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
        <label className="stat">Tópico<select value={topicId} onChange={(event) => setTopicId(event.target.value)}><option value="all">Todos</option>{availableTopics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</select></label>
        <label className="stat">Período<select value={days} onChange={(event) => setDays(event.target.value)}><option value="all">Todo o histórico</option><option value="7">Últimos 7 dias</option><option value="30">Últimos 30 dias</option><option value="90">Últimos 90 dias</option></select></label>
      </div>
    </section>
    {active?.retryable && <section className="resource-card" style={{ marginBottom: 18 }}><div className="section-head"><div><p className="eyebrow">REVISÃO ATIVA</p><h2>Refazer questão</h2></div><button className="text-btn" onClick={() => setActiveId(null)}>Fechar</button></div><b>{active.prompt}</b><div className="quiz-options" style={{ marginTop: 12 }}>{active.options.map((option, index) => <label className={'quiz-option ' + (checked[active.id] ? (index === active.correctIndex ? 'correct' : answers[active.id] === index ? 'incorrect' : '') : '')} key={index}><input type="radio" name={'retry-' + active.id} disabled={Boolean(checked[active.id])} checked={answers[active.id] === index} onChange={() => setAnswers((current) => ({ ...current, [active.id]: index }))} /><span>{String.fromCharCode(65 + index)}) {option}</span></label>)}</div>{checked[active.id] ? <><p><b>{answers[active.id] === active.correctIndex ? 'Resposta correta.' : 'Resposta incorreta.'}</b> {active.explanation}</p><button className="secondary" onClick={() => { setAnswers((current) => ({ ...current, [active.id]: undefined })); setChecked((current) => ({ ...current, [active.id]: false })); }}>Tentar novamente</button></> : <button className="primary" disabled={!Number.isInteger(answers[active.id])} onClick={() => submitRetry(active)}>Conferir resposta</button>}</section>}
    <section className="resource-card"><div className="section-head"><div><p className="eyebrow">HISTÓRICO INDIVIDUAL</p><h2>Questões que precisam de reforço</h2></div></div>
      {filtered.length ? <div style={{ display: 'grid', gap: 10 }}>{filtered.map((entry) => <article key={entry.id} style={{ padding: 13, border: '1px solid #e2e8f0', borderRadius: 10, display: 'grid', gap: 7 }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}><b>{entry.topicTitle || 'Assunto não identificado'}</b><span className="pill">{sourceLabels[entry.source] || 'Prática'} · {entry.recurrence} {entry.recurrence === 1 ? 'ocorrência' : 'ocorrências'}</span></div><p style={{ margin: 0 }}>{entry.prompt}</p><small className="muted">{entry.subjectName || 'Disciplina não identificada'} · {entry.date ? new Date(entry.date).toLocaleString('pt-BR') : 'Data não disponível'} · {entry.selectedIndex == null ? 'Sem resposta' : 'Resposta: ' + String.fromCharCode(65 + entry.selectedIndex)}{entry.correctIndex == null ? '' : ' · Gabarito: ' + String.fromCharCode(65 + entry.correctIndex)}</small>{entry.legacy && <small className="muted">Resposta registrada: {entry.selectedAnswer || 'Sem resposta'} · Gabarito: {entry.correctAnswer || 'não disponível'}</small>}{entry.explanation && <p className="muted" style={{ margin: 0 }}>{entry.explanation}</p>}{entry.retryable && <button className="secondary" style={{ justifySelf: 'start' }} onClick={() => { setActiveId(entry.id); setAnswers((current) => ({ ...current, [entry.id]: undefined })); setChecked((current) => ({ ...current, [entry.id]: false })); }}>Refazer questão</button>}{entry.legacy && <small className="muted">Registro histórico antigo: as alternativas originais não estão disponíveis para refazer.</small>}</article>)}</div> : <p className="muted">Nenhum erro corresponde aos filtros. Quando você responder questões e errar, elas aparecerão aqui.</p>}
    </section>
  </div>;
}
