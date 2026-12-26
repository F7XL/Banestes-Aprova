import React from 'react';
import {
  classifyMockConfidenceInsight,
  getMockConfidenceInsightLabel,
  getMockConfidenceLabel,
  summarizeMockConfidence,
} from '../lib/mock-exam-confidence.js';

export function MockExamCorrectionBadge({ answered, correct, confidence, reviewLater }) {
  const insight = classifyMockConfidenceInsight({ answered, correct, confidence });
  const insightLabel = getMockConfidenceInsightLabel(insight);
  const confidenceLabel = getMockConfidenceLabel(confidence);
  if (!insightLabel && !confidenceLabel && !reviewLater) return null;
  return <div className="mock-exam-correction-badges">
    {confidenceLabel && <span className={'pill mock-confidence-' + confidence}>{confidenceLabel}</span>}
    {reviewLater && <span className="pill">Revisar depois</span>}
    {insightLabel && <span className={'pill mock-insight-' + insight}>{insightLabel}</span>}
  </div>;
}

export default function MockExamCorrectionInsights({ questions, answers, confidence, reviewFlags }) {
  const summary = summarizeMockConfidence({ questions, answers, confidence, reviewFlags });
  return <section className="resource-card mock-exam-correction-insights" aria-labelledby="mock-confidence-insights-title">
    <div className="section-head">
      <div>
        <p className="eyebrow">CONFIANÇA E ATENÇÃO</p>
        <h2 id="mock-confidence-insights-title">O que a marcação revela</h2>
      </div>
    </div>
    <div className="stats">
      <div className="stat"><span>Acertou no chute</span><b>{summary.luckyGuess}</b><small>acerto sem segurança</small></div>
      <div className="stat"><span>Errou com certeza</span><b>{summary.confidentMiss}</b><small>possível lacuna de conteúdo</small></div>
      <div className="stat"><span>Revisar depois</span><b>{summary.reviewLater}</b><small>questões marcadas</small></div>
      <div className="stat"><span>Sem marcação</span><b>{summary.unmarked}</b><small>confiança não informada</small></div>
    </div>
    <p className="hint">“Acertou no chute” aponta acerto frágil. “Errou com certeza” separa lacuna de conteúdo de desatenção ou dúvida.</p>
  </section>;
}
