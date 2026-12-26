import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

export default function MockExamFocusBar({ active, onChange }) {
  const [supported] = useState(() => typeof document !== 'undefined' && Boolean(document.documentElement?.requestFullscreen));

  useEffect(() => {
    const app = document.querySelector('.app');
    if (!app) return undefined;
    app.classList.toggle('mock-focus-active', Boolean(active));
    return () => app.classList.remove('mock-focus-active');
  }, [active]);

  useEffect(() => {
    const sync = () => {
      if (!document.fullscreenElement && active) onChange?.(false);
    };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, [active, onChange]);

  async function toggle() {
    const next = !active;
    try {
      if (next && supported && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else if (!next && document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen can be blocked; the in-app focus layout still applies.
    }
    onChange?.(next);
  }

  return <div className="mock-exam-focus-bar">
    <button type="button" className={active ? 'primary' : 'secondary'} onClick={toggle} aria-pressed={active}>
      {active ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}
      {active ? 'Sair do modo foco' : 'Modo Foco'}
    </button>
    <small>Tela cheia para reduzir distrações durante o simulado.</small>
  </div>;
}
