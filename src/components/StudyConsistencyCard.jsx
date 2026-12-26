import React, { useEffect, useMemo, useState } from 'react';
import {
  buildStudyConsistency,
  readStudyConsistencyPreferences,
  writeStudyConsistencyPreferences,
} from '../lib/study-consistency.js';

const WEEKDAYS = [
  [0, 'Dom'],
  [1, 'Seg'],
  [2, 'Ter'],
  [3, 'Qua'],
  [4, 'Qui'],
  [5, 'Sex'],
  [6, 'Sáb'],
];

export default function StudyConsistencyCard({ userId, sessions = [], attempts = [] }) {
  const [preferences, setPreferences] = useState(() => readStudyConsistencyPreferences(typeof localStorage === 'undefined' ? null : localStorage, userId));
  useEffect(() => {
    setPreferences(readStudyConsistencyPreferences(typeof localStorage === 'undefined' ? null : localStorage, userId));
  }, [userId]);
  const consistency = useMemo(
    () => buildStudyConsistency({ sessions, attempts, ...preferences }),
    [sessions, attempts, preferences],
  );

  function update(patch) {
    setPreferences((current) => {
      const next = { ...current, ...patch };
      writeStudyConsistencyPreferences(localStorage, userId, next);
      return next;
    });
  }

  function toggleRestDay(day) {
    const selected = new Set(preferences.restWeekdays);
    if (selected.has(day)) selected.delete(day);
    else selected.add(day);
    update({ restWeekdays: [...selected] });
  }

  return <section className="resource-card study-consistency-card" aria-labelledby="study-consistency-title">
    <div className="section-head">
      <div>
        <p className="eyebrow">CONSTÂNCIA</p>
        <h2 id="study-consistency-title">Sequência e metas da semana</h2>
      </div>
      <span className="pill">{consistency.streak.streak} {consistency.streak.streak === 1 ? 'dia seguido' : 'dias seguidos'}</span>
    </div>
    <div className="stats">
      <div className="stat"><span>Sequência atual</span><b>{consistency.streak.streak}</b><small>{consistency.streak.studiedToday ? 'estudo registrado hoje' : consistency.streak.restToday ? 'hoje é dia de folga' : 'ainda sem estudo hoje'}</small></div>
      <div className="stat"><span>Horas líquidas</span><b>{consistency.weekly.hours.toLocaleString('pt-BR')} h</b><small>meta {consistency.weekly.weeklyHourGoal.toLocaleString('pt-BR')} h</small></div>
      <div className="stat"><span>Questões na semana</span><b>{consistency.weekly.questions}</b><small>meta {consistency.weekly.weeklyQuestionGoal}</small></div>
      <div className="stat"><span>Dias de folga</span><b>{preferences.restWeekdays.length}</b><small>não zeram a sequência</small></div>
    </div>
    <div className="study-consistency-goals">
      <div>
        <div className="study-consistency-goal-head"><b>Horas da semana</b><small>{consistency.weekly.hourProgress}%</small></div>
        <div className="progress-line" role="progressbar" aria-label="Progresso da meta semanal de horas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={consistency.weekly.hourProgress}><i style={{ width: consistency.weekly.hourProgress + '%' }}/></div>
      </div>
      <div>
        <div className="study-consistency-goal-head"><b>Questões da semana</b><small>{consistency.weekly.questionProgress}%</small></div>
        <div className="progress-line" role="progressbar" aria-label="Progresso da meta semanal de questões" aria-valuemin={0} aria-valuemax={100} aria-valuenow={consistency.weekly.questionProgress}><i style={{ width: consistency.weekly.questionProgress + '%' }}/></div>
      </div>
    </div>
    <div className="study-consistency-config">
      <fieldset>
        <legend>Dias de folga</legend>
        <div className="study-consistency-weekdays">
          {WEEKDAYS.map(([day, label]) => <label key={day}>
            <input type="checkbox" checked={preferences.restWeekdays.includes(day)} onChange={() => toggleRestDay(day)} />
            {label}
          </label>)}
        </div>
      </fieldset>
      <label>Meta semanal de horas
        <input type="number" min="1" max="80" step="0.5" value={preferences.weeklyHourGoal} onChange={(event) => update({ weeklyHourGoal: event.target.value })} />
      </label>
      <label>Meta semanal de questões
        <input type="number" min="1" max="2000" step="1" value={preferences.weeklyQuestionGoal} onChange={(event) => update({ weeklyQuestionGoal: event.target.value })} />
      </label>
    </div>
    <p className="hint">A sequência conta dias com sessão de estudo ou questão respondida. Os dias de folga escolhidos não interrompem a contagem.</p>
  </section>;
}
