import React, { useMemo } from 'react';
import { buildPerformanceInsights } from '../lib/performance-insights.js';

const signalStyles = {
  positive: { color: '#166534', background: '#f0fdf4' },
  warning: { color: '#92400e', background: '#fffbeb' },
  info: { color: '#334155', background: '#f8fafc' },
  neutral: { color: '#334155', background: '#f8fafc' },
};

export default function PerformanceInsights({ dashboard, masteryMap, onOpenTopic }) {
  const insights = useMemo(() => buildPerformanceInsights({ dashboard, masteryMap }), [dashboard, masteryMap]);
  const readiness = insights.readiness;
  return <div style={{ display: 'grid', gap: 18, marginBottom: 18 }}>
    <section className="resource-card">
      <div className="section-head"><div><p className="eyebrow">LEITURA INTEGRADA DO DESEMPENHO</p><h2>Índice de preparação</h2></div><span className="pill">Confiança {readiness.confidence.label}</span></div>
      {readiness.score === null ? <p className="muted">Ainda não há dados suficientes para calcular o indicador. Faça práticas e simulados para iniciar o acompanhamento.</p> : <div className="readiness-overview">
        <div className="readiness-score"><b style={{ fontSize: 38, lineHeight: 1 }}>{readiness.score}</b><small className="muted">de 100</small></div>
        <div><h3 style={{ margin: '0 0 8px' }}>{readiness.label}</h3><div style={{ display: 'grid', gap: 9 }}>{readiness.components.map((item) => <div key={item.key}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b>{item.label}</b><small>{item.score}% · {item.evidence}</small></div><div className="progress-line" role="progressbar" aria-label={item.label + ': ' + item.evidence} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.score}><i style={{ width: item.score + '%' }} /></div></div>)}</div></div>
      </div>}
      <p className="hint" style={{ marginTop: 12 }}>{readiness.disclaimer} A confiança aumenta conforme a quantidade de respostas, simulados e tópicos avaliados.</p>
    </section>
    <section className="resource-card">
      <div className="section-head"><div><p className="eyebrow">TIPO DE ESTUDO</p><h2>Teoria, questões e revisão</h2></div><span className="pill">Pomodoro · 42 dias</span></div>
      {dashboard?.studyTypes?.seconds ? <div style={{ display: 'grid', gap: 12 }}>{dashboard.studyTypes.types.map((item) => <div key={item.id}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b>{item.label}</b><small>{item.percent}% · {item.minutes} min</small></div><div className="progress-line" role="progressbar" aria-label={'Tempo em ' + item.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.percent}><i style={{ width: item.percent + '%' }} /></div></div>)}</div> : <p className="muted">Conclua blocos de Pomodoro marcando Teoria, Questões ou Revisão para ver a divisão do tempo.</p>}
    </section>
    <section className="resource-card">
      <div className="section-head"><div><p className="eyebrow">DIAGNÓSTICO AUTOMÁTICO</p><h2>O que seus dados mostram</h2></div><span className="pill">42 dias × 42 dias anteriores</span></div>
      <div className="stats" style={{ marginBottom: 14 }}>
        <div className="stat"><span>Variação de acertos</span><b>{dashboard?.comparison?.accuracyDelta == null ? '—' : (dashboard.comparison.accuracyDelta > 0 ? '+' : '') + dashboard.comparison.accuracyDelta + ' p.p.'}</b><small>comparação entre períodos equivalentes</small></div>
        <div className="stat"><span>Variação de prática</span><b>{dashboard?.comparison?.attemptsDelta == null ? '—' : (dashboard.comparison.attemptsDelta > 0 ? '+' : '') + dashboard.comparison.attemptsDelta}</b><small>questões respondidas</small></div>
        <div className="stat"><span>Tempo de estudo</span><b>{dashboard?.comparison?.studyMinutesDelta == null ? '—' : (dashboard.comparison.studyMinutesDelta > 0 ? '+' : '') + dashboard.comparison.studyMinutesDelta + ' min'}</b><small>em relação aos 42 dias anteriores</small></div>
        <div className="stat"><span>Cobertura de tópicos</span><b>{insights.summary.coverage}%</b><small>{insights.summary.evaluatedTopics}/{insights.summary.totalTopics} com amostra mínima</small></div>
      </div>
      {insights.signals.length ? <div style={{ display: 'grid', gap: 9 }}>{insights.signals.map((signal, index) => <article key={signal.title + index} style={{ padding: 12, borderRadius: 10, background: signalStyles[signal.type].background, color: signalStyles[signal.type].color }}><b>{signal.title}</b><p style={{ margin: '4px 0 0', color: 'inherit' }}>{signal.detail}</p></article>)}</div> : <p className="muted">Continue registrando atividades para identificar padrões de evolução.</p>}
    </section>
    <section className="resource-card">
      <div className="section-head"><div><p className="eyebrow">PONTOS DE ATENÇÃO</p><h2>Disciplinas para acompanhar</h2></div></div>
      {insights.subjectAlerts.length ? <div style={{ display: 'grid', gap: 12 }}>{insights.subjectAlerts.map((subject) => <article key={subject.subjectId}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><b>{subject.name}</b><span className="pill">{subject.accuracy}% · {subject.total} respostas</span></div><div className="progress-line" role="progressbar" aria-label={'Aproveitamento em ' + subject.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={subject.accuracy} style={{ marginTop: 6 }}><i style={{ width: subject.accuracy + '%' }} /></div><small className="muted">{subject.accuracyDelta === null ? 'Sem período anterior comparável' : (subject.accuracyDelta > 0 ? '+' : '') + subject.accuracyDelta + ' p.p. em relação ao período anterior'} · {subject.weight === 2 ? 'peso 2 no edital' : 'peso 1 no edital'}</small></article>)}</div> : <p className="muted">Ainda não há volume suficiente para comparar disciplinas. São necessárias pelo menos três respostas por disciplina.</p>}
    </section>
    <section className="resource-card">
      <div className="section-head"><div><p className="eyebrow">EVOLUÇÃO POR ASSUNTO</p><h2>Tópicos que merecem atenção</h2></div><span className="pill">Mínimo de 3 respostas</span></div>
      {dashboard?.topicPerformance?.length ? <div style={{ display: 'grid', gap: 10 }}>{dashboard.topicPerformance.slice(0, 5).map((topic) => <article key={topic.topicId} style={{ padding: 11, border: '1px solid #e2e8f0', borderRadius: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><b>{topic.title}</b><span className="pill">{topic.accuracy}%</span></div><small className="muted">{topic.subjectName} · {topic.correct}/{topic.total} acertos · {topic.accuracyDelta === null ? 'sem comparação anterior' : (topic.accuracyDelta > 0 ? '+' : '') + topic.accuracyDelta + ' p.p. em relação ao período anterior'}</small></article>)}</div> : <p className="muted">Ainda não há pelo menos três respostas recentes por tópico para apresentar uma comparação.</p>}
    </section>
  </div>;
}
