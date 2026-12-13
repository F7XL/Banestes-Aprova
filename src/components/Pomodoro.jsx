import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Play,Pause,RotateCcw,SkipForward,Timer,CheckCircle2,BookOpen} from 'lucide-react';

const DURATIONS={focus:25*60,short:5*60,long:15*60};
const LABELS={focus:'Foco',short:'Pausa curta',long:'Pausa longa'};
const STORAGE='banestes-pomodoro-';

function readState(key){
  try{
    const value=JSON.parse(localStorage.getItem(key)||'null');
    if(value&&['focus','short','long'].includes(value.phase)&&Number.isFinite(value.remainingMs))return value;
  }catch{}
  return {phase:'focus',remainingMs:DURATIONS.focus,running:false,endsAt:null,cycles:0};
}
function readHistory(key){try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[];}catch{return [];}}

function formatTime(ms){
  const seconds=Math.max(0,Math.ceil(ms/1000));
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}

export default function Pomodoro({userId,subjects=[]}){
  const stateKey=STORAGE+userId;
  const historyKey=stateKey+'-history';
  const [timer,setTimer]=useState(()=>readState(stateKey));
  const [history,setHistory]=useState(()=>readHistory(historyKey));
  const [subject,setSubject]=useState('');
  const [notice,setNotice]=useState('');
  const completionLock=useRef(false);

  useEffect(()=>{try{localStorage.setItem(stateKey,JSON.stringify(timer));}catch{}},[stateKey,timer]);
  useEffect(()=>{try{localStorage.setItem(historyKey,JSON.stringify(history.slice(0,100)));}catch{}},[historyKey,history]);

  useEffect(()=>{
    if(!timer.running||!timer.endsAt)return;
    const tick=()=>{
      const remainingMs=Math.max(0,timer.endsAt-Date.now());
      if(remainingMs>0){const displayedRemaining=Math.ceil(remainingMs/1000)*1000;setTimer(current=>current.remainingMs===displayedRemaining?current:{...current,remainingMs:displayedRemaining});return;}
      if(completionLock.current)return;
      completionLock.current=true;
      const finishedPhase=timer.phase;
      const nextCycles=finishedPhase==='focus'?timer.cycles+1:timer.cycles;
      if(finishedPhase==='focus'){
        const record={id:Date.now(),date:new Date().toISOString(),subject:subject||'Estudo geral',minutes:25};
        setHistory(current=>[record,...current].slice(0,100));
        setNotice('Bloco de foco concluído. Faça uma pausa.');
      }else{
        setNotice('Pausa concluída. Hora de voltar aos estudos.');
      }
      const nextPhase=finishedPhase==='focus'?(nextCycles%4===0?'long':'short'):'focus';
      setTimer({phase:nextPhase,remainingMs:DURATIONS[nextPhase],running:false,endsAt:null,cycles:nextCycles});
    };
    const interval=setInterval(tick,250);
    tick();
    return()=>clearInterval(interval);
  },[timer.running,timer.endsAt,timer.phase,timer.cycles,subject]);

  const start=()=>{
    completionLock.current=false;
    setNotice('');
    setTimer(current=>({...current,running:true,endsAt:Date.now()+current.remainingMs}));
  };
  const pause=()=>{
    setTimer(current=>({...current,running:false,remainingMs:Math.max(0,current.endsAt?current.endsAt-Date.now():current.remainingMs),endsAt:null}));
  };
  const reset=()=>{
    completionLock.current=false;
    setNotice('');
    setTimer(current=>({...current,running:false,remainingMs:DURATIONS[current.phase],endsAt:null}));
  };
  const skip=()=>{
    completionLock.current=false;
    setNotice('');
    setTimer(current=>{
      const cycles=current.phase==='focus'?current.cycles+1:current.cycles;
      const phase=current.phase==='focus'?(cycles%4===0?'long':'short'):'focus';
      return {phase,remainingMs:DURATIONS[phase],running:false,endsAt:null,cycles};
    });
  };
  const todayMinutes=useMemo(()=>{
    const today=new Date().toLocaleDateString('en-CA');
    return history.filter(item=>new Date(item.date).toLocaleDateString('en-CA')===today).reduce((sum,item)=>sum+(item.minutes||25),0);
  },[history]);
  const todaySessions=history.filter(item=>new Date(item.date).toDateString()===new Date().toDateString()).length;
  const progress=1-timer.remainingMs/DURATIONS[timer.phase];
  const circumference=2*Math.PI*92;

  return <div className="pomodoro-page">
    <section className="pomodoro-intro">
      <div><span className="pomodoro-kicker">GESTÃO DE TEMPO</span><h1>Pomodoro</h1><p>Estude em blocos de concentração, faça pausas e acompanhe seu tempo de foco.</p></div>
      <div className="pomodoro-intro-icon"><Timer size={30}/></div>
    </section>
    <section className="pomodoro-layout">
      <div className="pomodoro-main-card">
        <div className="pomodoro-tabs">{Object.entries(LABELS).map(([key,label])=><button key={key} className={timer.phase===key?'selected':''} onClick={()=>{completionLock.current=false;setNotice('');setTimer({phase:key,remainingMs:DURATIONS[key],running:false,endsAt:null,cycles:timer.cycles});}}>{label}</button>)}</div>
        <div className="pomodoro-clock">
          <svg viewBox="0 0 220 220" role="img" aria-label={`Tempo restante: ${formatTime(timer.remainingMs)}`}>
            <circle cx="110" cy="110" r="92" className="pomodoro-track"/>
            <circle cx="110" cy="110" r="92" className="pomodoro-progress" strokeDasharray={circumference} strokeDashoffset={circumference*Math.max(0,Math.min(1,progress))}/>
          </svg>
          <div className="pomodoro-time"><strong>{formatTime(timer.remainingMs)}</strong><span>{LABELS[timer.phase]}</span></div>
        </div>
        <div className="pomodoro-controls">
          {timer.running?<button className="primary" onClick={pause}><Pause size={17}/> Pausar</button>:<button className="primary" onClick={start}><Play size={17}/> {timer.remainingMs===DURATIONS[timer.phase]?'Iniciar':'Continuar'}</button>}
          <button className="secondary" onClick={reset} aria-label="Reiniciar etapa"><RotateCcw size={17}/> Reiniciar</button>
          <button className="secondary" onClick={skip}><SkipForward size={17}/> Pular</button>
        </div>
        {notice&&<p className="pomodoro-notice" role="status">{notice}</p>}
        <div className="pomodoro-cycle"><span>Ciclos de foco</span><div>{[0,1,2,3].map(i=><i key={i} className={i<timer.cycles%4?'done':''}/>)}</div><b>{timer.cycles} concluídos</b></div>
      </div>
      <aside className="pomodoro-side">
        <div className="pomodoro-side-card">
          <span className="pomodoro-kicker">SESSÃO ATUAL</span><label htmlFor="pomodoro-subject">Matéria estudada</label>
          <select id="pomodoro-subject" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">Estudo geral</option>{subjects.map(item=><option key={item.id} value={item.name}>{item.name}</option>)}</select>
          <p className="pomodoro-hint"><BookOpen size={14}/> Selecione a disciplina antes de iniciar o bloco de foco.</p>
        </div>
        <div className="pomodoro-side-card">
          <span className="pomodoro-kicker">HOJE</span><div className="pomodoro-today"><div><strong>{Math.floor(todayMinutes/60)}h {todayMinutes%60}min</strong><span>tempo de foco</span></div><div><strong>{todaySessions}</strong><span>blocos concluídos</span></div></div>
        </div>
        <div className="pomodoro-side-card">
          <span className="pomodoro-kicker">MÉTODO</span><div className="pomodoro-method"><p><b>25 min</b> de concentração</p><p><b>5 min</b> de pausa curta</p><p><b>15 min</b> após quatro blocos</p></div><small className="pomodoro-hint">O cronômetro usa o horário final para continuar correto quando o navegador fica em segundo plano.</small>
        </div>
      </aside>
    </section>
    <section className="pomodoro-history">
      <div className="pomodoro-history-head"><div><span className="pomodoro-kicker">ACOMPANHAMENTO</span><h2>Blocos recentes</h2></div><span>{history.length} registros neste dispositivo</span></div>
      {history.length?<div className="pomodoro-history-list">{history.slice(0,8).map(item=><div key={item.id}><CheckCircle2 size={17}/><span><b>{item.subject}</b><small>{new Date(item.date).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</small></span><strong>{item.minutes} min</strong></div>)}</div>:<p className="pomodoro-empty">Seus blocos concluídos aparecerão aqui.</p>}
    </section>
  </div>;
}
