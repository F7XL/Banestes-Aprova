import React, { useState } from 'react';
import AlternativeExplanations from './AlternativeExplanations.jsx';
import QuestionShortcutHint from './QuestionShortcutHint.jsx';
import QuizOptions from './QuizOptions.jsx';
import { useQuestionShortcuts } from '../hooks/useQuestionShortcuts.js';
import { toggleEliminatedOption } from '../lib/question-shortcuts.js';

export default function MockExamBoard({
  questions = [],
  answers = {},
  finished = false,
  disabled = false,
  currentIndex = 0,
  onSelect,
  onNavigate,
  renderQuestionExtra,
}) {
  const [eliminatedByQuestion, setEliminatedByQuestion] = useState({});
  const current = questions[currentIndex];
  const selectedIndex = Number.isInteger(answers[currentIndex]) ? answers[currentIndex] : null;
  const locked = finished || disabled;

  const selectOption = (questionIndex, optionIndex) => {
    onNavigate?.(questionIndex);
    onSelect?.(questionIndex, optionIndex);
    setEliminatedByQuestion((previous) => ({
      ...previous,
      [questionIndex]: (previous[questionIndex] || []).filter((index) => index !== optionIndex),
    }));
  };

  const toggleEliminate = (questionIndex, optionIndex) => {
    onNavigate?.(questionIndex);
    setEliminatedByQuestion((previous) => ({
      ...previous,
      [questionIndex]: toggleEliminatedOption(previous[questionIndex] || [], optionIndex),
    }));
  };

  useQuestionShortcuts({
    enabled: questions.length > 0 && !disabled,
    optionCount: current?.options?.length || 5,
    selectedIndex,
    locked,
    onSelect: (optionIndex) => selectOption(currentIndex, optionIndex),
    onToggleEliminate: (optionIndex) => toggleEliminate(currentIndex, optionIndex),
    onConfirm: () => {
      if (currentIndex < questions.length - 1) onNavigate?.(currentIndex + 1);
    },
    onPrev: () => onNavigate?.(Math.max(0, currentIndex - 1)),
    onNext: () => onNavigate?.(Math.min(questions.length - 1, currentIndex + 1)),
  });

  return <>
    <QuestionShortcutHint />
    {questions.map((question, index) => <article
      id={'mock-question-' + index}
      tabIndex={-1}
      aria-label={'Questão ' + (index + 1) + ' de ' + questions.length}
      className={'quiz-question' + (index === currentIndex ? ' quiz-question-focused' : '')}
      key={question.id}
      data-mock-question-index={index}
      onClick={() => onNavigate?.(index)}
    >
      <div className="quiz-question-head">
        <b>{index + 1}. [{question.subjectName}] {question.text}</b>
        {question.difficulty && <span className={'difficulty-tag ' + question.difficulty}>{question.difficulty === 'easy' ? 'Fácil' : question.difficulty === 'hard' ? 'Difícil' : 'Média'}</span>}
      </div>
      <QuizOptions
        name={'mock-' + index}
        options={question.options}
        selectedIndex={Number.isInteger(answers[index]) ? answers[index] : null}
        eliminated={eliminatedByQuestion[index] || []}
        locked={locked}
        correctIndex={question.correct}
        onSelect={(optionIndex) => selectOption(index, optionIndex)}
        onToggleEliminate={(optionIndex) => toggleEliminate(index, optionIndex)}
      />
      {renderQuestionExtra?.(question, index)}
      {finished && <><AlternativeExplanations explanations={question.optionExplanations} generalExplanation={question.explanation} resultLabel={answers[index] === question.correct ? 'Você acertou esta questão.' : 'Você errou esta questão.'} /><small className="muted" style={{ display: 'block', marginTop: 6 }}>Tópico: {question.topicTitle} · Peso {question.weight}</small></>}
    </article>)}
  </>;
}
