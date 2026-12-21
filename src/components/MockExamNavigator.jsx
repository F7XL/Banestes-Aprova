import React, { useMemo } from 'react';
import { buildMockQuestionNavigation, summarizeMockQuestionNavigation } from '../lib/mock-exam-navigation.js';

export default function MockExamNavigator({ questions, answers, currentIndex, onNavigate }) {
  const items = useMemo(
    () => buildMockQuestionNavigation(questions, answers, currentIndex),
    [questions, answers, currentIndex],
  );
  const summary = summarizeMockQuestionNavigation(items);

  return <details className="mock-exam-navigator">
    <summary>
      <span className="mock-exam-navigator-copy">
        <b>Mapa das questões</b>
        <small>{summary.answered} respondidas · {summary.unanswered} em branco · {summary.total} no total</small>
      </span>
      <span className="mock-exam-navigator-progress">{summary.progress}% concluído</span>
    </summary>
    <div className="mock-exam-navigator-body">
      <div className="mock-exam-progress-track" role="progressbar" aria-label="Progresso das respostas" aria-valuemin={0} aria-valuemax={summary.total} aria-valuenow={summary.answered}>
        <span style={{ width: summary.progress + '%' }} />
      </div>
      <div className="mock-exam-question-grid" role="group" aria-label="Ir diretamente para uma questão">
        {items.map((item) => <button
          key={item.questionId || item.index}
          type="button"
          className={'mock-exam-question-jump ' + item.status}
          aria-label={item.ariaLabel}
          aria-current={item.current ? 'step' : undefined}
          onClick={() => onNavigate(item.index)}
        >{item.number}</button>)}
      </div>
      <div className="mock-exam-navigator-legend">
        <span><i className="answered"/> Respondida</span>
        <span><i className="unanswered"/> Em branco</span>
        <span><i className="current"/> Questão atual</span>
      </div>
    </div>
  </details>;
}
