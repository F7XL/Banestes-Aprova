import React from 'react';
import { MOCK_CONFIDENCE_LEVELS, MOCK_CONFIDENCE_LABELS } from '../lib/mock-exam-confidence.js';

export default function MockExamQuestionMeta({
  index,
  confidence = null,
  reviewLater = false,
  disabled = false,
  onConfidence,
  onReviewLater,
}) {
  return <div className="mock-exam-question-meta">
    <div className="mock-exam-confidence" role="group" aria-label={'Confiança na questão ' + (index + 1)}>
      <span>Confiança</span>
      {MOCK_CONFIDENCE_LEVELS.map((level) => <button
        key={level}
        type="button"
        className={confidence === level ? 'selected' : ''}
        aria-pressed={confidence === level}
        disabled={disabled}
        onClick={() => onConfidence?.(confidence === level ? null : level)}
      >{MOCK_CONFIDENCE_LABELS[level]}</button>)}
    </div>
    <label className="mock-exam-review-flag">
      <input
        type="checkbox"
        checked={Boolean(reviewLater)}
        disabled={disabled}
        onChange={(event) => onReviewLater?.(event.target.checked)}
      />
      Revisar depois
    </label>
  </div>;
}
