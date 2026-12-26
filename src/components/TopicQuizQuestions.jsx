import React, { useMemo, useState } from 'react';
import AlternativeExplanations from './AlternativeExplanations.jsx';
import QuestionShortcutHint from './QuestionShortcutHint.jsx';
import QuizOptions from './QuizOptions.jsx';
import { useQuestionShortcuts } from '../hooks/useQuestionShortcuts.js';
import { toggleEliminatedOption } from '../lib/question-shortcuts.js';

export default function TopicQuizQuestions({
  questions = [],
  answers = {},
  result = null,
  namePrefix = 'quiz',
  onSelect,
  onConfirm,
}) {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [eliminatedByQuestion, setEliminatedByQuestion] = useState({});
  const locked = Boolean(result);
  const currentIndex = Math.min(focusedIndex, Math.max(questions.length - 1, 0));
  const current = questions[currentIndex];
  const selectedIndex = Number.isInteger(answers[currentIndex]) ? answers[currentIndex] : null;
  const eliminated = eliminatedByQuestion[currentIndex] || [];
  const allAnswered = questions.length > 0 && questions.every((_, index) => Number.isInteger(answers[index]));

  useQuestionShortcuts({
    enabled: questions.length > 0,
    optionCount: current?.options?.length || 5,
    selectedIndex,
    locked,
    onSelect: (optionIndex) => {
      onSelect?.(currentIndex, optionIndex);
      setEliminatedByQuestion((previous) => ({
        ...previous,
        [currentIndex]: (previous[currentIndex] || []).filter((index) => index !== optionIndex),
      }));
    },
    onToggleEliminate: (optionIndex) => {
      setEliminatedByQuestion((previous) => ({
        ...previous,
        [currentIndex]: toggleEliminatedOption(previous[currentIndex] || [], optionIndex),
      }));
      if (selectedIndex === optionIndex) onSelect?.(currentIndex, undefined);
    },
    onConfirm: () => {
      if (!locked && allAnswered) onConfirm?.();
    },
    onPrev: () => setFocusedIndex((index) => Math.max(0, index - 1)),
    onNext: () => setFocusedIndex((index) => Math.min(questions.length - 1, index + 1)),
  });

  const items = useMemo(() => questions, [questions]);

  return <>
    <QuestionShortcutHint />
    {items.map((question, questionIndex) => <div
      className={'quiz-question' + (questionIndex === currentIndex ? ' quiz-question-focused' : '')}
      key={question.id ?? questionIndex}
      onClick={() => setFocusedIndex(questionIndex)}
    >
      <div className="quiz-question-head">
        <b>{questionIndex + 1}. {question.text}</b>
        {question.difficulty && <span className={'difficulty-tag ' + question.difficulty}>{question.difficulty === 'easy' ? 'Fácil' : question.difficulty === 'hard' ? 'Difícil' : 'Média'}</span>}
      </div>
      {question.sourceReference && <small className="muted" style={{ display: 'block', marginTop: 4 }}>{question.sourceReference}</small>}
      <QuizOptions
        name={namePrefix + '-' + questionIndex}
        options={question.options}
        selectedIndex={Number.isInteger(answers[questionIndex]) ? answers[questionIndex] : null}
        eliminated={eliminatedByQuestion[questionIndex] || []}
        locked={locked}
        correctIndex={question.correct}
        onSelect={(optionIndex) => {
          setFocusedIndex(questionIndex);
          onSelect?.(questionIndex, optionIndex);
          setEliminatedByQuestion((previous) => ({
            ...previous,
            [questionIndex]: (previous[questionIndex] || []).filter((index) => index !== optionIndex),
          }));
        }}
        onToggleEliminate={(optionIndex) => {
          setFocusedIndex(questionIndex);
          setEliminatedByQuestion((previous) => ({
            ...previous,
            [questionIndex]: toggleEliminatedOption(previous[questionIndex] || [], optionIndex),
          }));
          if (answers[questionIndex] === optionIndex) onSelect?.(questionIndex, undefined);
        }}
      />
      {result && <AlternativeExplanations explanations={question.optionExplanations} generalExplanation={question.explanation} resultLabel={answers[questionIndex] === question.correct ? 'Você acertou esta questão.' : 'Você errou esta questão.'} />}
    </div>)}
  </>;
}
