import React,{useEffect,useMemo,useRef,useState} from 'react';
import { getLocalDateKey } from '../lib/local-date.js';
import {Play,Pause,RotateCcw,SkipForward,Timer,X,ChevronDown,ChevronUp,BookOpen,CheckCircle2,Settings2,Target,Cloud,CloudOff} from 'lucide-react';
import {POMODORO_DURATIONS,createPomodoroState,normalizePomodoroState,getPomodoroRemainingMs,formatPomodoroTime,getDailyFocusMinutes,isPomodoroSession,POMODORO_SESSION_TYPES,POMODORO_STUDY_TYPES,POMODORO_STUDY_TYPE_LABELS,normalizePomodoroStudyType,buildPomodoroSessionNotes,clampPomodoroPosition,getPendingPomodoroSessions,getPomodoroSessionTimes} from '../lib/pomodoro.js';

const LABELS={focus:'Foco',short:'Pausa curta',long:'Pausa longa'};
const STORAGE='banestes-pomodoro-v2-';
const HISTORY_LIMIT=100;
const EMPTY_SESSIONS=Object.freeze([]);
const EMPTY_SUBJECTS=Object.freeze([]);
function readJson(key,fallback){try{const value=JSON.parse(localStorage.getItem(key)||'null');return value??fallback;}catch{return fallback;}}
function readTimer(key){return normalizePomodoroState(readJson(key,null));}
function readHistory(key){const value=readJson(key,[]);return Array.isArray(value)?value:[];}
function getSessionSubject(row,subjects){try{const notes=JSON.parse(row.notes||'{}');if(notes.subjectName)return notes.subjectName;}catch{}return subjects.find(item=>item.id===row.subject_id)?.name||'Estudo geral';}

export default function Pomodoro({userId,subjects=EMPTY_SUBJECTS,supabase,sessions=EMPTY_SESSIONS,initialGoalMinutes=120,onSessionSaved,menuOpen=false}){
 const stateKey=STORAGE+userId,historyKey=stateKey+'-history';
 const [timer,setTimer]=useState(()=>readTimer(stateKey));
 const [history,setHistory]=useState(()=>readHistory(historyKey));
 const [cloudSessions,setCloudSessions]=useState(sessions);
 const [subjectId,setSubjectId]=useState('');
 const [studyType,setStudyType]=useState(()=>normalizePomodoroStudyType(readTimer(stateKey).studyType));
 const [notice,setNotice]=useState('');
 const [open,setOpen]=useState(false),[details,setDetails]=useState(false);
 const [now,setNow]=useState(()=>Date.now());
 const [goal,setGoal]=useState(()=>[30,60,90,120,150,180,240,300,360].includes(Number(initialGoalMinutes))?Number(initialGoalMinutes):120);
 const [goalSaving,setGoalSaving]=useState(false),[syncError,setSyncError]=useState('');
 const completionLock=useRef(false);
 const syncingFocusIds=useRef(new Set());
 const [position,setPosition]=useState(null);
 const dragRef=useRef(null);
 const positionKey=stateKey+'-widget-position';

 useEffect(()=>{
  try{
   const saved=JSON.parse(localStorage.getItem(positionKey)||'null');
   if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)){
    const root=document.querySelector('.pomodoro-float-root');
    const panel=root?.querySelector('.pomodoro-float');
    const width=panel?.offsetWidth||Math.min(340,window.innerWidth-24),height=panel?.offsetHeight||Math.min(480,window.innerHeight-24);
    setPosition(clampPomodoroPosition(saved,{width:window.innerWidth,height:window.innerHeight},{width,height}));
   }
  }catch{}
 },[positionKey]);
 useEffect(()=>{
  const resize=()=>{
   const root=document.querySelector('.pomodoro-float-root');
   if(!root)return;
   const panel=root.querySelector('.pomodoro-float');
   const width=panel?.offsetWidth||Math.min(340,window.innerWidth-24),height=panel?.offsetHeight||Math.min(480,window.innerHeight-24);
   setPosition(current=>{
    if(!current)return current;
    const next=clampPomodoroPosition(current,{width:window.innerWidth,height:window.innerHeight},{width,height});
    return next.x===current.x&&next.y===current.y?current:next;
   });
  };
  window.addEventListener('resize',resize);
  return()=>window.removeEventListener('resize',resize);
 },[]);
 useEffect(()=>{
  if(!position)return;
  try{localStorage.setItem(positionKey,JSON.stringify(position));}catch{}
 },[position,positionKey]);
 useEffect(()=>{
  const move=event=>{
   const drag=dragRef.current;
   if(!drag||event.pointerId!==drag.pointerId)return;
   const root=document.querySelector('.pomodoro-float-root');
   const width=root?.offsetWidth||340,height=root?.offsetHeight||480;
   setPosition(clampPomodoroPosition({x:event.clientX-drag.offsetX,y:event.clientY-drag.offsetY},{width:window.innerWidth,height:window.innerHeight},{width,height}));
  };
  const end=event=>{if(dragRef.current&&event.pointerId===dragRef.current.pointerId)dragRef.current=null;};
  window.addEventListener('pointermove',move);
  window.addEventListener('pointerup',end);
  window.addEventListener('pointercancel',end);
  return()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);};
 },[]);
 function beginDrag(event){
  if(event.target.closest('button'))return;
  const rect=event.currentTarget.closest('.pomodoro-float-root').getBoundingClientRect();
  dragRef.current={pointerId:event.pointerId,offsetX:event.clientX-rect.left,offsetY:event.clientY-rect.top};
  event.currentTarget.setPointerCapture?.(event.pointerId);
 }
 const subject=subjects.find(item=>item.id===subjectId);
 const remainingMs=getPomodoroRemainingMs(timer,now);
 const todayMinutes=getDailyFocusMinutes(cloudSessions,history,now);
 const todayKey=getLocalDateKey(now);
 const todayCloudCount=cloudSessions.filter(row=>isPomodoroSession(row)&&row.started_at&&getLocalDateKey(row.started_at)===todayKey).length;
 const todayLocalCount=history.filter(row=>!row.synced&&row.date&&getLocalDateKey(row.date)===todayKey).length;
 const todayCount=todayCloudCount+todayLocalCount;
 const progress=Math.max(0,Math.min(1,1-remainingMs/POMODORO_DURATIONS[timer.phase]));
 const circumference=2*Math.PI*42;
 const historyItems=useMemo(()=>{
  const cloud=cloudSessions.filter(isPomodoroSession).map(row=>({id:row.id,date:row.started_at,subject:getSessionSubject(row,subjects),minutes:Math.round((Number(row.duration_seconds)||0)/60),synced:true}));
  return [...history.filter(row=>!row.synced),...cloud].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,5);
 },[history,cloudSessions,subjects]);

 useEffect(()=>{setCloudSessions(current=>current===sessions?current:sessions);},[sessions]);
 useEffect(()=>{
  for(const row of getPendingPomodoroSessions(history)){
   const times=getPomodoroSessionTimes(row);
   if(!times)continue;
   const subjectName=row.subject||'Estudo geral';
   onSessionSaved?.({
    id:row.id,user_id:userId,subject_id:row.subjectId||null,
    started_at:times.startedAt,ended_at:times.endedAt,duration_seconds:1500,
    session_type:'study',
    notes:buildPomodoroSessionNotes({subjectName,studyType:row.studyType||studyType}),
    local_pending:true,
   });
  }
 },[history,userId]);
 useEffect(()=>{void retryPendingFocusSessions();const retry=()=>void retryPendingFocusSessions();window.addEventListener('online',retry);return()=>window.removeEventListener('online',retry);},[history,supabase,userId]);
 useEffect(()=>{let active=true;if(!supabase||!userId)return;supabase.from('study_sessions').select('*').eq('user_id',userId).in('session_type',POMODORO_SESSION_TYPES).order('started_at',{ascending:false}).limit(100).then(({data,error})=>{if(active&&!error&&Array.isArray(data))setCloudSessions(data.filter(isPomodoroSession));});return()=>{active=false;};},[supabase,userId]);
 useEffect(()=>{try{localStorage.setItem(stateKey,JSON.stringify(timer));}catch{}},[stateKey,timer]);
 useEffect(()=>{try{localStorage.setItem(historyKey,JSON.stringify(history.slice(0,HISTORY_LIMIT)));}catch{}},[historyKey,history]);
 useEffect(()=>{if(!timer.running)return;const id=setInterval(()=>setNow(Date.now()),200);return()=>clearInterval(id);},[timer.running,timer.endsAt]);
 useEffect(()=>{
  if(!timer.running||remainingMs>0||completionLock.current)return;
  completionLock.current=true;
  const completedAt=new Date().toISOString();
  if(timer.phase==='focus'){
   const startedAt=timer.focusStartedAt||new Date(now-POMODORO_DURATIONS.focus).toISOString();
   const localId='local-'+Date.now();
   const entry={id:localId,date:completedAt,startedAt,endedAt:completedAt,subject:subject?.name||'Estudo geral',subjectId:subject?.id||null,studyType:normalizePomodoroStudyType(studyType),minutes:25,synced:false};
   setHistory(previous=>[entry,...previous].slice(0,HISTORY_LIMIT));
   onSessionSaved?.({
    id:localId,user_id:userId,subject_id:subject?.id||null,
    started_at:startedAt,ended_at:completedAt,duration_seconds:1500,
    session_type:'study',
    notes:buildPomodoroSessionNotes({subjectName:subject?.name||'Estudo geral',studyType}),
    local_pending:true,
   });
   setNotice('Bloco de foco concluído. Faça uma pausa.');
   void persistFocusSession({id:localId,startedAt,endedAt:completedAt,subjectId:subject?.id||null,subjectName:subject?.name||'Estudo geral',studyType});
  }else setNotice('Pausa concluída. Volte aos estudos.');
  const cycles=timer.phase==='focus'?timer.cycles+1:timer.cycles;
  const next=timer.phase==='focus'?(cycles%4===0?'long':'short'):'focus';
  setTimer({ ...createPomodoroState(),phase:next,remainingMs:POMODORO_DURATIONS[next],cycles,studyType:normalizePomodoroStudyType(studyType) });
 },[timer.running,remainingMs,timer.phase,timer.cycles,timer.focusStartedAt,now,subject?.id,subject?.name,studyType]);

 async function persistFocusSession({id,startedAt,endedAt,subjectId:chosenSubjectId,subjectName,studyType:sessionStudyType}){
  if(!supabase||!userId)return false;
  if(syncingFocusIds.current.has(id))return false;
  syncingFocusIds.current.add(id);
  try{
   const notes=buildPomodoroSessionNotes({subjectName,studyType:sessionStudyType||studyType});
   const existing=await supabase.from('study_sessions').select('*').eq('user_id',userId).eq('ended_at',endedAt).eq('session_type','study').eq('notes',notes).limit(1).maybeSingle();
   if(existing.error)throw existing.error;
   let data=existing.data;
   if(!data){
    const inserted=await supabase.from('study_sessions').insert({
     user_id:userId,subject_id:chosenSubjectId,started_at:startedAt,ended_at:endedAt,
     duration_seconds:1500,session_type:'study',notes
    }).select('*').single();
    if(inserted.error)throw inserted.error;
    data=inserted.data;
   }
   setHistory(previous=>previous.map(row=>row.id===id?{...row,synced:true}:row));
   setCloudSessions(previous=>[data,...previous.filter(row=>row.id!==data.id)].slice(0,100));
   setSyncError('');
   onSessionSaved?.({...data,client_session_id:id});
   return true;
  }catch(error){
   setSyncError(error?.message||'Falha ao sincronizar o bloco.');
   setNotice('Bloco concluído, mas a sincronização falhou. Ele continua salvo neste dispositivo e será reenviado quando a conexão voltar.');
   return false;
  }finally{syncingFocusIds.current.delete(id);}
 }
 async function retryPendingFocusSessions(){
  if(!supabase||!userId||!navigator.onLine)return;
  for(const row of getPendingPomodoroSessions(history)){
   const times=getPomodoroSessionTimes(row);
   if(!times)continue;
   await persistFocusSession({id:row.id,...times,subjectId:row.subjectId||null,subjectName:row.subject||'Estudo geral',studyType:row.studyType||studyType});
  }
 }

 function start(){
  completionLock.current=false;setNotice('');
  setNow(Date.now());
  setTimer(value=>({...value,running:true,endsAt:Date.now()+Math.max(0,value.remainingMs),focusStartedAt:value.phase==='focus'?(value.focusStartedAt||new Date().toISOString()):null}));
 }
 function pause(){
  const current=Date.now();
  setTimer(value=>({...value,running:false,remainingMs:getPomodoroRemainingMs(value,current),endsAt:null}));
  setNow(current);
 }
 function reset(){
  completionLock.current=false;setNotice('');
  setTimer(value=>({...value,running:false,remainingMs:POMODORO_DURATIONS[value.phase],endsAt:null,focusStartedAt:null}));
 }
 function skip(){
  completionLock.current=false;setNotice('');
  setTimer(value=>{
   const cycles=value.phase==='focus'?value.cycles+1:value.cycles;
   const next=value.phase==='focus'?(cycles%4===0?'long':'short'):'focus';
   return {...createPomodoroState(),phase:next,remainingMs:POMODORO_DURATIONS[next],cycles,studyType:normalizePomodoroStudyType(studyType)};
  });
 }
 function changePhase(phase){
  completionLock.current=false;setNotice('');
  setTimer(value=>({...createPomodoroState(),phase,remainingMs:POMODORO_DURATIONS[phase],cycles:value.cycles,studyType:normalizePomodoroStudyType(studyType)}));
 }
 async function changeGoal(value){
  const next=Number(value);if(![30,60,90,120,150,180,240,300,360].includes(next))return;
  setGoal(next);setGoalSaving(true);setSyncError('');
  try{
   if(!supabase)throw new Error('Conexão indisponível.');
   const {error}=await supabase.auth.updateUser({data:{daily_study_goal_minutes:next}});
   if(error)throw error;
  }catch(error){setSyncError(error?.message||'Não foi possível sincronizar a meta.');}
  finally{setGoalSaving(false);}
 }

 const goalProgress=Math.min(100,Math.round(todayMinutes/goal*100));
 return <div inert={menuOpen} aria-hidden={menuOpen} className={`pomodoro-float-root ${open?"is-expanded":"is-minimized"}`} style={open&&position?{left:position.x,top:position.y,right:"auto",bottom:"auto"}:undefined}>
  {!open?<button className="pomodoro-launcher" type="button" onClick={()=>{setDetails(false);setOpen(true);}} aria-label={timer.running?`Abrir Pomodoro. Tempo restante ${formatPomodoroTime(remainingMs)}`:'Abrir Pomodoro'} title={timer.running?`Pomodoro · ${formatPomodoroTime(remainingMs)}`:'Pomodoro'}><Timer size={22}/></button>:
  <section className="pomodoro-float" aria-label="Widget Pomodoro">
   <header className="pomodoro-float-head" onPointerDown={beginDrag} title="Arraste para mover o widget" aria-label="Mover widget Pomodoro"><div><span className="pomodoro-kicker">TRILORA</span><b><Timer size={15}/> Pomodoro</b></div><button type="button" onClick={()=>{setDetails(false);setOpen(false);}} aria-label="Minimizar Pomodoro" title="Minimizar — o atalho continuará visível"><X size={18}/></button></header>
   <div className="pomodoro-float-tabs" role="group" aria-label="Etapa do Pomodoro">{Object.entries(LABELS).map(([key,label])=><button type="button" key={key} className={timer.phase===key?'selected':''} aria-pressed={timer.phase===key} onClick={()=>changePhase(key)}>{label}</button>)}</div>
   <div className="pomodoro-float-clock"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" className="pomodoro-float-track"/><circle cx="50" cy="50" r="42" className="pomodoro-float-progress" strokeDasharray={circumference} strokeDashoffset={circumference*(1-progress)}/></svg><div><strong>{formatPomodoroTime(remainingMs)}</strong><small>{LABELS[timer.phase]}</small></div></div>
   <div className="pomodoro-float-controls">{timer.running?<button className="primary" onClick={pause}><Pause size={16}/> Pausar</button>:<button className="primary" onClick={start}><Play size={16}/> {remainingMs===POMODORO_DURATIONS[timer.phase]?'Iniciar':'Continuar'}</button>}<button className="secondary pomodoro-reset-button" onClick={reset} title="Zerar"><RotateCcw size={15}/> <span>Zerar</span></button><button className="secondary" onClick={skip} title="Pular etapa"><SkipForward size={16}/></button></div>
   {notice&&<p className="pomodoro-float-notice" role="status">{notice}</p>}
   <button type="button" className="pomodoro-details-toggle" aria-expanded={details} aria-controls="pomodoro-float-details" onClick={()=>setDetails(value=>!value)}><Settings2 size={14}/> Meta diária e acompanhamento {details?<ChevronUp size={14}/>:<ChevronDown size={14}/>}</button>
   <div id="pomodoro-float-details" className="pomodoro-float-details" hidden={!details}>
    <label htmlFor="pomodoro-subject"><BookOpen size={14}/> Matéria estudada</label>
    <select id="pomodoro-subject" value={subjectId} onChange={event=>setSubjectId(event.target.value)}><option value="">Estudo geral</option>{subjects.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>
    <label htmlFor="pomodoro-study-type"><BookOpen size={14}/> Tipo de estudo</label>
    <select id="pomodoro-study-type" value={studyType} onChange={event=>{const next=normalizePomodoroStudyType(event.target.value);setStudyType(next);setTimer(value=>({...value,studyType:next}));}}>{POMODORO_STUDY_TYPES.map(type=><option key={type} value={type}>{POMODORO_STUDY_TYPE_LABELS[type]}</option>)}</select>
    <div className="pomodoro-goal-head"><label htmlFor="pomodoro-goal"><Target size={14}/> Meta diária de foco</label><span>{todayMinutes}/{goal} min</span></div>
    <select id="pomodoro-goal" value={goal} onChange={event=>changeGoal(event.target.value)} disabled={goalSaving}>{[30,60,90,120,150,180,240,300,360].map(value=><option key={value} value={value}>{value>=60?Math.floor(value/60)+'h'+(value%60?' '+value%60+'min':''):value+' minutos'} por dia</option>)}</select>
    <div className="pomodoro-goal-track" role="progressbar" aria-label="Meta diária de foco" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(todayMinutes,goal)} aria-valuetext={todayMinutes+' de '+goal+' minutos'}><i style={{width:goalProgress+'%'}}/></div>
    <div className="pomodoro-float-today"><span><b>{todayMinutes} min</b> foco hoje</span><span><b>{todayCount}</b> blocos concluídos</span></div>
    <div className="pomodoro-sync-state">{syncError?<><CloudOff size={13}/> {syncError}</>:<><Cloud size={13}/> Meta e blocos sincronizados na conta</>}</div>
    <div className="pomodoro-float-history">{historyItems.map(item=><div key={item.id}><CheckCircle2 size={13}/><span>{item.subject}</span><small>{new Date(item.date).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></div>)}{!historyItems.length&&<small>Nenhum bloco concluído ainda.</small>}</div>
   </div>
   <footer className="pomodoro-float-foot"><span>{todayMinutes} min líquidos hoje · {todayCount} pomodoros</span><span>25 / 5 / 15 min</span></footer>
  </section>}
 </div>;
}
