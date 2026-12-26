import React from 'react';
import { SHORTCUT_HINT } from '../lib/question-shortcuts.js';

export default function QuestionShortcutHint() {
  return <p className="quiz-shortcut-hint muted">{SHORTCUT_HINT}</p>;
}
