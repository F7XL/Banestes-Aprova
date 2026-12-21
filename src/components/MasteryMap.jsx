import React, { useMemo, useState } from 'react';

const levelOrder = ['weak', 'developing', 'insufficient', 'mastered'];
const levelColor = { weak: '#b45309', developing: '#315b70', insufficient: '#64748b', mastered: '#15803d' };

export default function MasteryMap({ data, onOpenTopic }) {
  const [subjectId, setSubjectId] = useState('all');
  const [level, setLevel] = useState('all');
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    return (data?.topics || []).filter((topic) =>
      (subjectId === 'all' || topic.subjectId === subjectId) &&
      (level === 'all' || topic.level === level) &&
      (!normalized || (topic.topicTitle + ' ' + topic.subjectName).toLocaleLowerCase('pt-BR').includes(normalized))
    ).sort((a, b) => levelOrder.indexOf(a.level) - levelOrder.indexOf(b.level) || (a.weightedAccuracy ?? -1) - (b.weightedAccuracy ?? -1) || a.topicTitle.localeCompare(b.topicTitle, 'pt-BR'));
  }, [data, subjectId, level, query]);
  const counts = data?.counts || { weak: 0, developing: 0, insufficient: 0, mastered: 0 };
  return <div>
    <div className="page-heading"><p className="eyebrow">INTELIGÊNCIA DE APRENDIZAGEM</p><h1>Mapa de domínio</h1><p>Veja quais assuntos já estão consistentes e quais ainda precisam de prática. A classificação usa até 180 dias de respostas registradas e não confunde poucas questões com domínio.</p></div>
    <section className="stats">
      <div className="stat"><span>Precisam de reforço</span><b>{counts.weak}</b><small>aproveitamento ponderado abaixo de 55%</small></div>
      <div className="stat"><span>Em desenvolvimento</span><b>{counts.developing}</b><small>prática em andamento; domínio ainda não confirmado</small></div>
      <div className="stat"><span>Dominados</span><b>{counts.mastered}</b><small>amostra e desempenho consistentes</small></div>
      <div className="stat"><span>Dados insuficientes</span><b>{counts.insufficient}</b><small>menos de 3 respostas ou menos de 2 questões diferentes</small></div>
    </section>
    <section className="resource-card" style={{ marginBottom: 18 }}>
      <div className="section-head"><div><p className="eyebrow">VISÃO POR DISCIPLINA</p><h2>Cobertura e aproveitamento</h2></div></div>
      {(data?.subjects || []).length ? <div style={{ display: 'grid', gap: 15 }}>{data.subjects.map((subject) => <article key={subject.subjectId}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}><b>{subject.subjectName}</b><small className="muted">{subject.practicedTopics}/{subject.topicCount} tópicos com prática iniciada · {subject.evaluatedTopics} com amostra mínima · {subject.accuracy === null ? 'sem aproveitamento' : subject.accuracy + '%'}</small></div>
        <div className="progress-line" role="progressbar" aria-label={'Cobertura de ' + subject.subjectName} aria-valuemin={0} aria-valuemax={100} aria-valuenow={subject.coverage}><i style={{ width: subject.coverage + '%' }} /></div>
        <small className="muted">{subject.masteredTopics} dominados · {subject.weakTopics} precisam de reforço · {subject.total} respostas</small>
      </article>)}</div> : <p className="muted">Nenhuma disciplina disponível.</p>}
    </section>
    <section className="resource-card">
      <div className="section-head"><div><p className="eyebrow">MAPA POR TÓPICO</p><h2>Seu nível de domínio</h2></div><span className="pill">{data?.evaluatedTopics || 0}/{data?.totalTopics || 0} com amostra mínima</span></div>
      <div className="resource-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', marginBottom: 15 }}>
        <label className="stat">Pesquisar<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Disciplina ou tópico" /></label>
        <label className="stat">Disciplina<select value={subjectId} onChange={(event) => setSubjectId(event.target.value)}><option value="all">Todas</option>{(data?.subjects || []).map((subject) => <option key={subject.subjectId} value={subject.subjectId}>{subject.subjectName}</option>)}</select></label>
        <label className="stat">Classificação<select value={level} onChange={(event) => setLevel(event.target.value)}><option value="all">Todas</option><option value="weak">Precisa de reforço</option><option value="developing">Em desenvolvimento</option><option value="mastered">Dominado</option><option value="insufficient">Dados insuficientes</option></select></label>
      </div>
      {filtered.length ? <div style={{ display: 'grid', gap: 10 }}>{filtered.map((topic) => <article key={topic.topicId} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 13, display: 'grid', gap: 7 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}><b>{topic.topicTitle}</b><span className="pill" style={{ color: levelColor[topic.level] }}>{topic.label}</span></div>
        <small className="muted">{topic.subjectName} · confiança {topic.confidenceLabel.toLocaleLowerCase('pt-BR')}</small>
        {topic.total ? <><div className="progress-line" role="progressbar" aria-label={'Aproveitamento em ' + topic.topicTitle} aria-valuemin={0} aria-valuemax={100} aria-valuenow={topic.weightedAccuracy ?? 0}><i style={{ width: (topic.weightedAccuracy ?? 0) + '%', background: levelColor[topic.level] }} /></div><small className="muted">{topic.correct}/{topic.total} acertos · {topic.uniqueQuestions} questões diferentes · {topic.weightedAccuracy}% ponderado por dificuldade{topic.recentAccuracy === null ? '' : ' · últimos 30 dias: ' + topic.recentAccuracy + '%'} </small><small className="muted">Fácil {topic.difficultyCounts.easy} · média {topic.difficultyCounts.medium} · difícil {topic.difficultyCounts.hard}</small></> : <small className="muted">Ainda não há respostas registradas neste tópico.</small>}
        {topic.total > 0 && topic.total < 10 && <small className="muted">Para ser classificado como dominado: pelo menos 10 respostas, 7 questões diferentes, 80% ponderado e pelo menos 3 respostas nos últimos 30 dias, mantendo 75% de acertos.</small>}
        <button type="button" className="secondary" style={{ justifySelf: 'start' }} onClick={() => onOpenTopic?.(topic.topicId, topic.subjectId)}>Estudar este tópico</button>
      </article>)}</div> : <p className="muted">Nenhum tópico corresponde aos filtros.</p>}
      <p className="hint" style={{ marginTop: 14 }}>O aproveitamento pondera questões difíceis um pouco mais. A classificação de domínio exige amostra mínima e bom desempenho recente; não é uma previsão de nota na prova.</p>
    </section>
  </div>;
}
