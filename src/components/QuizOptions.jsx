import React from 'react';

export default function QuizOptions({
  name,
  options = [],
  selectedIndex = null,
  eliminated = [],
  locked = false,
  correctIndex = null,
  onSelect,
  onToggleEliminate,
}) {
  const struck = new Set(Array.isArray(eliminated) ? eliminated : []);
  return <div className="quiz-options">{options.map((option, index) => {
    const eliminatedOption = struck.has(index);
    const resultClass = locked && Number.isInteger(correctIndex)
      ? (index === correctIndex ? 'correct' : selectedIndex === index ? 'incorrect' : '')
      : '';
    return <div className={'quiz-option-row' + (eliminatedOption ? ' eliminated' : '')} key={index}>
      <label className={'quiz-option ' + resultClass + (eliminatedOption ? ' eliminated' : '')}>
        <input
          type="radio"
          name={name}
          disabled={locked}
          checked={selectedIndex === index}
          onChange={() => onSelect?.(index)}
        />
        <span>{String.fromCharCode(65 + index)}) {option}</span>
      </label>
      <button
        type="button"
        className="quiz-eliminate-btn"
        disabled={locked}
        aria-pressed={eliminatedOption}
        aria-label={(eliminatedOption ? 'Desriscar' : 'Riscar') + ' alternativa ' + String.fromCharCode(65 + index)}
        onClick={() => onToggleEliminate?.(index)}
      >{eliminatedOption ? 'Desriscar' : 'Riscar'}</button>
    </div>;
  })}</div>;
}
