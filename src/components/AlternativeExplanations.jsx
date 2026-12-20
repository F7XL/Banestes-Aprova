import React from 'react';
import { getOptionExplanationEntries, getMissingOptionExplanationKeys } from '../lib/option-explanations.js';

export default function AlternativeExplanations({ explanations, generalExplanation, resultLabel }) {
  const entries = getOptionExplanationEntries(explanations);
  const missing = getMissingOptionExplanationKeys(explanations);

  return (
    <section className="alternative-explanations" aria-label="Correção e explicações das alternativas">
      {resultLabel && <p className="alternative-result"><b>{resultLabel}</b></p>}
      <h5>Por que cada alternativa está certa ou errada</h5>
      {entries.length > 0 ? (
        <ul className="alternative-explanation-list">
          {entries.map(({ key, explanation }) => (
            <li key={key}>
              <b>{key})</b> {explanation}
            </li>
          ))}
        </ul>
      ) : (
        <p className="alternative-explanations-pending">
          As justificativas individuais A–E ainda não foram cadastradas para esta questão.
        </p>
      )}
      {entries.length > 0 && missing.length > 0 && (
        <p className="alternative-explanations-pending">
          Justificativas ainda pendentes: {missing.join(', ')}.
        </p>
      )}
      {generalExplanation && (
        <div className="general-explanation">
          <b>Explicação geral do gabarito</b>
          <p>{generalExplanation}</p>
        </div>
      )}
    </section>
  );
}
