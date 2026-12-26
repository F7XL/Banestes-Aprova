import { useEffect, useRef } from 'react';
import { resolveQuestionShortcut, shouldIgnoreShortcutEvent } from '../lib/question-shortcuts.js';

export function useQuestionShortcuts({
  enabled = true,
  optionCount = 5,
  selectedIndex = null,
  locked = false,
  onSelect,
  onToggleEliminate,
  onConfirm,
  onPrev,
  onNext,
} = {}) {
  const lastOptionKeyRef = useRef(null);
  const handlersRef = useRef({ onSelect, onToggleEliminate, onConfirm, onPrev, onNext });
  handlersRef.current = { onSelect, onToggleEliminate, onConfirm, onPrev, onNext };

  useEffect(() => {
    if (!enabled) return undefined;

    const onKeyDown = (event) => {
      if (shouldIgnoreShortcutEvent(event)) return;
      const action = resolveQuestionShortcut(event, {
        optionCount,
        selectedIndex,
        lastOptionKey: lastOptionKeyRef.current,
        locked,
      });
      if (action.type === 'none') return;

      if (action.type === 'select' || action.type === 'toggle-eliminate' || action.type === 'confirm' || action.type === 'prev' || action.type === 'next') {
        event.preventDefault();
      }

      if (action.type === 'select') {
        lastOptionKeyRef.current = String(event.key || '').toLowerCase();
        handlersRef.current.onSelect?.(action.optionIndex);
        return;
      }
      if (action.type === 'toggle-eliminate') {
        lastOptionKeyRef.current = null;
        handlersRef.current.onToggleEliminate?.(action.optionIndex);
        return;
      }
      lastOptionKeyRef.current = null;
      if (action.type === 'confirm') handlersRef.current.onConfirm?.();
      if (action.type === 'prev') handlersRef.current.onPrev?.();
      if (action.type === 'next') handlersRef.current.onNext?.();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, optionCount, selectedIndex, locked]);
}
