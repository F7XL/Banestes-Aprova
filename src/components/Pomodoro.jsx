import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Play,Pause,RotateCcw,SkipForward,Timer,X,ChevronDown,ChevronUp,BookOpen,CheckCircle2,Settings2} from 'lucide-react';

const DURATIONS={focus:25*60,short:5*60,long:15*60};
const LABELS={focus:'Foco',short:'Pausa curta',long:'Pausa longa'};
const STORAGE='banestes-pomodoro-';
function readState(key){try{const v=JSON.parse(localStorage.getItem(key)||'null');if(v&&['focus','short','long'].includes(v.phase)&&Number.isFinite(v.remainingMs))return v;}catch{}return {phase:'focus',remainingMs:DURATIONS.focus,running:false,endsAt:null,cycles:0};}
function readHistory(key){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch{return [];}}
function formatTime(ms){const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}

export default function Pomodoro({userId,subjects=[]}){
 const stateKey=STORAGE+userId,historyKey=stateKey+'-history';
 const [timer,setTimer]=useState(()=>readState(stateKey)),[history,setHistory]=useState(()=>readHistory(historyKey));
 const [subject,setSubject]=useState(''),[notice,setNotice]=useState(''),[open,setOpen]=useState(false),[details,setDetails]=useState(false);
 const completionLock=useRef(false);
 useEffect(()=>{try{localStorage.setItem(stateKey,JSON.stringify(timer));}catch{}},[stateKey,timer]);
 useEffect(()=>{try{localStorage.setItem(historyKey,JSON.stringify(history.slice(0,100)));}catch{}},[historyKey,history]);
 useEffect(()=>{if(!timer.running||!timer.endsAt)return;const tick=()=>{const left=Math.max(0,timer.endsAt-Date.now());if(left>0){const shown=Math.ceil(left/1000)*1000;setTimer(v=>v.remainingMs===shown?v:{...v,remainingMs:shown});return;}if(completionLock.current)return;completionLock.current=true;const phase=timer.phase,cycles=phase==='focus'?timer.cycles+1:timer.cycles;if(phase==='focus'){setHistory(v=>[{id:Date.now(),date:new Date().toISOString(),subject:subject||'Estudo geral',minutes:25},...v].slice(0,100));setNotice('Bloco concluído. Faça uma pausa.');}else setNotice('Pausa concluída. Volte aos estudos.');const next=phase==='focus'?(cycles%4===0?'long':'short'):'focus';setTimer({phase:next,remainingMs:DURATIONS[next],running:false,endsAt:null,cycles});};const id=setInterval(tick,250);tick();return()=>clearInterval(id);},[timer.running,timer.endsAt,timer.phase,timer.cycles,subject]);
 const start=()=>{completionLock.current=false;setNotice('');setTimer(v=>({...v,running:true,endsAt:Date.now()+v.remainingMs}));};
 const pause=()=>setTimer(v=>({...v,running:false,remainingMs:Math.max(0,v.endsAt? v.endsAt-Date.now():v.remainingMs),endsAt:null}));
 const reset=()=>{completionLock.current=false;setNotice('');setTimer(v=>({...v,running:false,remainingMs:DURATIONS[v.phase],endsAt:null}));};
 const skip=()=>{completionLock.current=false;setNotice('');setTimer(v=>{const cycles=v.phase==='focus'?v.cycles+1:v.cycles;const next=v.phase==='focus'?(cycles%4===0?'long':'short'):'focus';return {phase:next,remainingMs:DURATIONS[next],running:false,endsAt:null,cycles};});};
 const today=history.filter(x=>new Date(x.date).toDateString()===new Date().toDateString());
 const todayMinutes=today.reduce((sum,x)=>sum+(x.minutes||25),0);
 const progress=1-timer.remainingMs/DURATIONS[timer.phase],circ=2*Math.PI*42;
 return <div className="pomodoro-float-root">
  {!open?<button className="pomodoro-launcher" onClick={()=>setOpen(true)} aria-label="Abrir Pomodoro"><Timer size={21}/><span>{timer.running?formatTime(timer.remainingMs):'Pomodoro'}</span><i className={timer.running?'is-running':''}/></button>:
  <section className="pomodoro-float" aria-label="Widget Pomodoro">
   <header className="pomodoro-float-head"><div><span className="pomodoro-kicker">BANESTES APROVA</span><b><Timer size={15}/> Pomodoro</b></div><button onClick={()=>setOpen(false)} aria-label="Minimizar Pomodoro"><X size={18}/></button></header>
   <div className="pomodoro-float-tabs">{Object.entries(LABELS).map(([key,label])=><button key={key} className={timer.phase===key?'selected':''} onClick={()=>{completionLock.current=false;setNotice('');setTimer(v=>({phase:key,remainingMs:DURATIONS[key],running:false,endsAt:null,cycles:v.cycles}));}}>{label}</button>)}</div>
   <div className="pomodoro-float-clock"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" className="pomodoro-float-track"/><circle cx="50" cy="50" r="42" className="pomodoro-float-progress" strokeDasharray={circ} strokeDashoffset={circ*Math.max(0,Math.min(1,progress))}/></svg><div><strong>{formatTime(timer.remainingMs)}</strong><small>{LABELS[timer.phase]}</small></div></div>
   <div className="pomodoro-float-controls">{timer.running?<button className="primary" onClick={pause}><Pause size={16}/> Pausar</button>:<button className="primary" onClick={start}><Play size={16}/> {timer.remainingMs===DURATIONS[timer.phase]?'Iniciar':'Continuar'}</button>}<button className="secondary" onClick={reset} title="Reiniciar"><RotateCcw size={16}/></button><button className="secondary" onClick={skip} title="Pular etapa"><SkipForward size={16}/></button></div>
   {notice&&<p className="pomodoro-float-notice" role="status">{notice}</p>}
   <button className="pomodoro-details-toggle" onClick={()=>setDetails(v=>!v)}><Settings2 size={14}/> Matéria e acompanhamento {details?<ChevronUp size={14}/>:<ChevronDown size={14}/>}</button>
   {details&&<div className="pomodoro-float-details"><label htmlFor="pomodoro-subject"><BookOpen size={14}/> Matéria estudada</label><select id="pomodoro-subject" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">Estudo geral</option>{subjects.map(s=><option key={s.id} value={s.name}>{s.name}</option>)}</select><div className="pomodoro-float-today"><span><b>{todayMinutes} min</b> estudados hoje</span><span><b>{today.length}</b> blocos concluídos</span></div><div className="pomodoro-float-history">{history.slice(0,3).map(x=><div key={x.id}><CheckCircle2 size={13}/><span>{x.subject}</span><small>{new Date(x.date).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></div>)}{!history.length&&<small>Nenhum bloco concluído ainda.</small>}</div></div>}
   <footer className="pomodoro-float-foot"><span>{timer.cycles} blocos de foco concluídos</span><span>25 / 5 / 15 min</span></footer>
  </section>}
 </div>;
}
