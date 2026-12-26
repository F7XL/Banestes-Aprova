import React,{useEffect,useMemo,useRef,useState} from 'react';
const LandingPage = React.lazy(() => import('./components/LandingPage.jsx'));
import { normalizeTopicQuizAnswers, normalizeTopicQuizResults } from './lib/topic-quiz-state.js';
import { mergeTopicProgressState, normalizeTopicProgressOutbox, queueTopicProgressUpdate, removeSyncedTopicProgressRows } from './lib/topic-progress-sync.js';
import { buildErrorNotebookEntries } from './lib/error-notebook.js';
import { intensivePlan } from './data/study-plan.js';
import { useAuth } from './hooks/useAuth.js';
import Pomodoro from './components/Pomodoro.jsx';
import { mergeStudySessionRows } from './lib/pomodoro.js';
import { fetchAllStudySessions, upsertStudySession } from './lib/study-session-query.js';
import { fetchAllQuestionAttempts } from './lib/question-attempt-query.js';
import { fetchAllPublishedQuestions, fetchAllPublishedQuestionExplanations } from './lib/question-bank-query.js';
const SettingsPanel = React.lazy(() => import('./components/SettingsPanel.jsx'));
import {calculateWeightedScore,readStoredJson,writeStoredJson,buildMockErrorEntries,isValidMockDraft,getMockDraftCurrentIndex,getPendingTopicAttemptRows,groupTopicAttemptRowsByTimestamp,getTopicAttemptKey,buildTopicAttemptInsertRows,reconcileTopicAttemptRows,removeSyncedTopicAttemptRows,toggleProgressState} from './lib/study-utils.js';
import {calculateSubjectBreakdown,calculateTopicBreakdown,remainingExamSeconds,buildQuestionAttemptRows,EXAM_DURATION_SECONDS} from './lib/mock-exam.js';
import { DEFAULT_PREFERENCES, applyAppearanceToDocument, applyLandingAppearanceToDocument, normalizePreferences } from './lib/theme-palettes.js';
import TriloraSymbol from './components/TriloraSymbol.jsx';
import { mergePerformanceAttempts, dedupePerformanceAttempts } from './lib/performance-data.js';
import {createQuestionTimingState,updateQuestionVisibility,pauseQuestionTimers,resumeQuestionTimers,finalizeQuestionTimings} from './lib/mock-exam-timing.js';
import { readMockDraftMarks } from './lib/mock-exam-confidence.js';
import {createMockExamSyncRecord,readMockExamOutbox,mockExamOutboxKey,syncMockExamRecord} from './lib/mock-exam-sync.js';
import { appendUserQueueItems, upsertUserQueueItem, removeUserQueueItems, mutateUserQueue, runUserQueueTask } from './lib/user-queue.js';
import { usePerformance } from './hooks/usePerformance.js';
import { buildStudyCycle, recordTopicReviewResult } from './lib/study-cycle.js';
import { buildMasteryMap } from './lib/mastery-map.js';
import MasteryMap from './components/MasteryMap.jsx';
import { calculateAdaptiveStudyPlan, calculateAdaptiveDailyCapacity, calculateAdaptiveTargetHours, resolveAdaptiveDailyCapacity } from './lib/adaptive-study-plan.js';
import { getLocalDateKey, getMsUntilNextLocalDay } from './lib/local-date.js';
import {createClient} from '@supabase/supabase-js';
import {BookOpen,LayoutDashboard,Library,ClipboardList,LogOut,ChevronRight,FileText,Clock3,GraduationCap,Menu,X,RefreshCw,Settings,Sparkles,Compass,Lock,PanelLeftClose,PanelLeftOpen,Check} from 'lucide-react';
import { findOpenStudyTopic, studyAreaMode } from './lib/study-area.js';
import { loadSubjectLessonContent } from './lib/lesson-content-subject-loader.js';
import { normalizeTopicStudyStage } from './lib/study-sequence.js';
import TopicCycleIndicator from './components/TopicCycleIndicator.jsx';
import HomePage from './pages/HomePage.jsx';
import SubjectsPage from './pages/SubjectsPage.jsx';
import PlanPage from './pages/PlanPage.jsx';
import EvolutionPage from './pages/EvolutionPage.jsx';
import MockExamPage from './pages/MockExamPage.jsx';
import LibraryPage from './pages/LibraryPage.jsx';
import ErrorsPage from './pages/ErrorsPage.jsx';
const URL=import.meta.env.VITE_SUPABASE_URL; const KEY=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase=URL&&KEY?createClient(URL,KEY):null;

export default function App(){
 const [loadedUserId,setLoadedUserId]=useState(null);
 const [lessonModules,setLessonModules]=useState(null);
 const [optionExplanationsLoadedUserId,setOptionExplanationsLoadedUserId]=useState(null);
 const explanationFetchUsers=useRef(new Set());
 const intelligenceDialogRef=useRef(null);
 const mobileSidebarRef=useRef(null);
 const [preferences,setPreferences]=useState(DEFAULT_PREFERENCES);
 const [todayDate,setTodayDate]=useState(()=>new Date());
 const [page,setPage]=useState('home'),[showIntelligenceSoon,setShowIntelligenceSoon]=useState(false),[planTopicFilter,setPlanTopicFilter]=useState('all'),[mockQuestions,setMockQuestions]=useState([]),[mockAnswers,setMockAnswers]=useState({}),[mockFinished,setMockFinished]=useState(false),[pendingMockSync,setPendingMockSync]=useState(false),[mockStartedAt,setMockStartedAt]=useState(null),[mockOwnerId,setMockOwnerId]=useState(null),[mockHistory,setMockHistory]=useState([]),[mockErrors,setMockErrors]=useState([]),[diagnosticAttempts,setDiagnosticAttempts]=useState([]),[reviewAttempts,setReviewAttempts]=useState([]),[mockRemainingSeconds,setMockRemainingSeconds]=useState(EXAM_DURATION_SECONDS),[mockQuestionTimings,setMockQuestionTimings]=useState({}),[mockCurrentIndex,setMockCurrentIndex]=useState(0),[mockConfidence,setMockConfidence]=useState({}),[mockReviewFlags,setMockReviewFlags]=useState({}),[mockFocusMode,setMockFocusMode]=useState(false),[performanceAttempts,setPerformanceAttempts]=useState([]),[studySessions,setStudySessions]=useState([]),[briefings,setBriefings]=useState([]),[topicQuestions,setTopicQuestions]=useState([]),[subjects,setSubjects]=useState([]),[topics,setTopics]=useState([]),[materials,setMaterials]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[selected,setSelected]=useState(null),[expanded,setExpanded]=useState({}),[query,setQuery]=useState(''),[done,setDone]=useState({}),[mobile,setMobile]=useState(false),[quizAnswers,setQuizAnswers]=useState({}),[quizResults,setQuizResults]=useState({}),[topicStages,setTopicStages]=useState({}),[topicProgressRows,setTopicProgressRows]=useState([]),[cycleState,setCycleState]=useState({cursor:0,reviewedAtByTopic:{}}),[adaptiveTargetHours,setAdaptiveTargetHours]=useState(63),[adaptiveMaxDailyMinutes,setAdaptiveMaxDailyMinutes]=useState(120),[adaptiveCapacityMode,setAdaptiveCapacityMode]=useState('auto'),[adaptiveTargetMode,setAdaptiveTargetMode]=useState('auto');
 const {session,email,setEmail,password,setPassword,authBusy,authError,authNotice,signIn,signUp,signOut,setUsername,usernameBusy,usernameError,usernameNotice,changePassword,passwordBusy,passwordError,passwordNotice}=useAuth(supabase,setError);
const finishMockExamLock=useRef(false),syncingMockExamUsers=useRef(new Set()),activeUserIdRef=useRef(session?.user?.id||null),mockQuestionTimingRef=useRef(createQuestionTimingState()),mockVisibleQuestionIndexesRef=useRef(new Set());
 const syncingTopicAttemptUsers=useRef(new Set()),syncingTopicProgressUsers=useRef(new Set());
 const doneRef=useRef(done),cycleStateRef=useRef(cycleState);
 const userId=session?.user?.id||null;
 const [sidebarCollapsed,setSidebarCollapsed]=useState(false);
 const [studyDrawerOpen,setStudyDrawerOpen]=useState(false);
 useEffect(()=>{
  if(!showIntelligenceSoon)return;
  const dialog=intelligenceDialogRef.current;
  const previousFocus=document.activeElement;
  const previousBodyOverflow=document.body.style.overflow;
  const previousRootOverflow=document.documentElement.style.overflow;
  document.body.style.overflow='hidden';
  document.documentElement.style.overflow='hidden';
  const getFocusable=()=>Array.from(dialog?.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')||[]);
  getFocusable()[0]?.focus();
  const handleDialogKeyDown=(event)=>{
   if(event.key==='Escape'){setShowIntelligenceSoon(false);return;}
   if(event.key!=='Tab')return;
   const items=getFocusable();
   if(!items.length){event.preventDefault();dialog?.focus();return;}
   const first=items[0],last=items[items.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  };
  document.addEventListener('keydown',handleDialogKeyDown);
  return()=>{
   document.removeEventListener('keydown',handleDialogKeyDown);
   document.body.style.overflow=previousBodyOverflow;
   document.documentElement.style.overflow=previousRootOverflow;
   if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus();
  };
 },[showIntelligenceSoon]);
 useEffect(()=>{
  if(!mobile)return;
  const sidebar=mobileSidebarRef.current;
  const previousFocus=document.activeElement;
  const scrollY=window.scrollY;
  const root=document.documentElement;
  const body=document.body;
  const previousRootStyles={overflow:root.style.overflow,overscrollBehavior:root.style.overscrollBehavior};
  const previousBodyStyles={position:body.style.position,top:body.style.top,left:body.style.left,right:body.style.right,width:body.style.width,overflow:body.style.overflow,overscrollBehavior:body.style.overscrollBehavior};
  root.style.overflow='hidden';
  root.style.overscrollBehavior='none';
  body.style.position='fixed';
  body.style.top=`-${scrollY}px`;
  body.style.left='0';
  body.style.right='0';
  body.style.width='100%';
  body.style.overflow='hidden';
  body.style.overscrollBehavior='none';
  const getFocusable=()=>Array.from(sidebar?.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')||[]);
  getFocusable()[0]?.focus();
  const handleMobileMenuKeyDown=(event)=>{
   if(event.key==='Escape'){event.preventDefault();setMobile(false);return;}
   if(event.key!=='Tab')return;
   const items=getFocusable();
   if(!items.length){event.preventDefault();sidebar?.focus();return;}
   const first=items[0],last=items[items.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  };
  document.addEventListener('keydown',handleMobileMenuKeyDown);
  return()=>{
   document.removeEventListener('keydown',handleMobileMenuKeyDown);
   root.style.overflow=previousRootStyles.overflow;
   root.style.overscrollBehavior=previousRootStyles.overscrollBehavior;
   Object.assign(body.style,previousBodyStyles);
   window.scrollTo(0,scrollY);
   if(previousFocus?.isConnected&&typeof previousFocus.focus==='function')previousFocus.focus({preventScroll:true});
  };
 },[mobile]);
 useEffect(()=>{const needsQuiz=['subjects','mock'].includes(page)&&!lessonModules?.quiz;const openTopic=page==='subjects'?findOpenStudyTopic(expanded,topics):null;const openSubject=openTopic?subjects.find(subject=>subject.id===openTopic.subject_id):null;const subjectKey=openSubject?.name||'';const needsLessonCore=page==='subjects'&&Boolean(openTopic)&&!lessonModules?.lesson;const needsSubject=page==='subjects'&&Boolean(openTopic)&&Boolean(subjectKey)&&(!lessonModules?.subject||lessonModules.subjectKey!==subjectKey);if(!needsQuiz&&!needsLessonCore&&!needsSubject)return;let active=true;const quizPromise=needsQuiz?import('./lib/quiz-content.js'):Promise.resolve(lessonModules?.quiz);const lessonPromise=needsLessonCore?import('./lib/lesson-content.js'):Promise.resolve(lessonModules?.lesson);const subjectPromise=needsSubject?loadSubjectLessonContent(subjectKey):Promise.resolve(lessonModules?.subject);Promise.all([lessonPromise,quizPromise,subjectPromise]).then(([lesson,quiz,subject])=>{if(active)setLessonModules(current=>({lesson:lesson||current?.lesson||null,quiz:quiz||current?.quiz||null,subject:subject||current?.subject||null,subjectKey:subject?subjectKey:(current?.subjectKey||null)}));}).catch(error=>{if(active)setError('Não foi possível carregar o conteúdo de estudo: '+(error?.message||'erro inesperado'));});return()=>{active=false;};},[page,lessonModules,expanded,topics,subjects]);
 useEffect(()=>{if(!['subjects','mock'].includes(page)||!userId||loadedUserId!==userId||optionExplanationsLoadedUserId===userId||explanationFetchUsers.current.has(userId))return;explanationFetchUsers.current.add(userId);(async()=>{try{const {data,error}=await fetchAllPublishedQuestionExplanations(supabase);if(error)throw error;if(activeUserIdRef.current===userId){const byId=new Map((data||[]).map(row=>[row.id,row.option_explanations]));setTopicQuestions(current=>current.map(question=>({...question,option_explanations:byId.get(question.id)||null})));setOptionExplanationsLoadedUserId(userId);}}catch(error){if(activeUserIdRef.current===userId)setError('Não foi possível carregar as justificativas das alternativas: '+(error?.message||'erro inesperado'));}finally{explanationFetchUsers.current.delete(userId);}})();},[page,userId,loadedUserId,optionExplanationsLoadedUserId]);
 useEffect(()=>{if(!userId)return;const saved=readStoredJson(localStorage,'trilora-preferences-'+userId,{});const next=normalizePreferences(saved);setPreferences(next);writeStoredJson(localStorage,'trilora-preferences-'+userId,next);},[userId]);
 useEffect(()=>{if(!userId)return;try{setSidebarCollapsed(localStorage.getItem('trilora-sidebar-collapsed-'+userId)==='1');}catch{}},[userId]);
 const toggleSidebarCollapsed=()=>setSidebarCollapsed(current=>{const next=!current;if(userId){try{localStorage.setItem('trilora-sidebar-collapsed-'+userId,next?'1':'0');}catch{}}return next;});
 const updatePreferences=(updater)=>setPreferences(current=>{const next=typeof updater==='function'?updater(current):updater; if(userId)writeStoredJson(localStorage,'trilora-preferences-'+userId,next);return next;});
 useEffect(()=>{if(!session){applyLandingAppearanceToDocument();return;}applyAppearanceToDocument({palette:preferences.palette,mode:preferences.mode});},[session,preferences.palette,preferences.mode]);
 const userDataReady=Boolean(userId&&loadedUserId===userId);
 activeUserIdRef.current=userId;
 doneRef.current=done;
 cycleStateRef.current=cycleState;
 async function syncPendingMockExams(userId=session?.user?.id){
  if(!userId||!supabase||!navigator.onLine||activeUserIdRef.current!==userId)return;
  return runUserQueueTask(userId,'mock-exam-sync',async()=>{
  if(activeUserIdRef.current!==userId||syncingMockExamUsers.current.has(userId))return;
  syncingMockExamUsers.current.add(userId);
  let queue=readMockExamOutbox(localStorage,userId);
  if(activeUserIdRef.current===userId)setPendingMockSync(queue.length>0);
  try{
   for(const initialRecord of [...queue]){
    let record=initialRecord;
    try{
     const {record:savedRecord,sessionRow}=await syncMockExamRecord({
      supabase,record,
      onSessionPersisted:async(nextRecord)=>{
       record=nextRecord;
       const saved=await upsertUserQueueItem(localStorage,mockExamOutboxKey(userId),userId,nextRecord,{ownerField:'userId'});
       if(!saved.ok)throw new Error('Não foi possível atualizar a fila local de sincronização.');
      }
     });
     record=savedRecord;
     if(activeUserIdRef.current!==userId)continue;
     const removed=await removeUserQueueItems(localStorage,mockExamOutboxKey(userId),userId,[record.id],{ownerField:'userId'});
     if(!removed.ok)throw new Error('A sincronização terminou, mas não foi possível atualizar a fila local.');
     const persisted={...record.result,id:sessionRow.id,clientExamId:record.id,date:sessionRow.started_at,durationSeconds:sessionRow.duration_seconds};
     const localHistory=readStoredJson(localStorage,'banestes-mock-history-'+userId,[]);
     const updated=[persisted,...localHistory.filter(item=>item.id!==record.id&&item.clientExamId!==record.id&&item.id!==sessionRow.id)].slice(0,20);
     writeStoredJson(localStorage,'banestes-mock-history-'+userId,updated);
     if(activeUserIdRef.current===userId){
      setMockHistory(updated);
      setStudySessions(previous=>upsertStudySession(previous,sessionRow));
      setPerformanceAttempts(previous=>mergePerformanceAttempts(previous,record.attempts,userId).sort((a,b)=>Date.parse(b.attempted_at)-Date.parse(a.attempted_at)));
     }
    }catch(e){
     if(activeUserIdRef.current===userId)setError('O resultado do simulado está preservado neste dispositivo. A sincronização permanece pendente: '+(e?.message||'erro inesperado'));
    }
   }
   if(activeUserIdRef.current===userId)setPendingMockSync(readMockExamOutbox(localStorage,userId).length>0);
  }finally{syncingMockExamUsers.current.delete(userId);}
  });
 }
 async function syncPendingTopicAttempts(userId=session?.user?.id){
  if(!userId||!supabase||!navigator.onLine||activeUserIdRef.current!==userId)return;
  return runUserQueueTask(userId,'topic-attempt-sync',async()=>{
  if(activeUserIdRef.current!==userId||syncingTopicAttemptUsers.current.has(userId))return;
  syncingTopicAttemptUsers.current.add(userId);
  const key='banestes-local-question-attempts-'+userId;
  try{
   const queue=readStoredJson(localStorage,key,[]);
   const pending=getPendingTopicAttemptRows(queue,userId);
   if(!pending.length)return;
   const syncedKeys=new Set();
   for(const [attemptedAt,rows] of groupTopicAttemptRowsByTimestamp(pending)){
    if(activeUserIdRef.current!==userId)throw new Error('A sessão mudou durante a sincronização.');
    const ids=[...new Set(rows.map(row=>row.question_id))];
    const existing=await supabase.from('question_attempts').select('question_id,attempted_at,selected_option,is_correct').eq('user_id',userId).eq('attempted_at',attemptedAt).in('question_id',ids);
    if(existing.error)throw existing.error;
    if(activeUserIdRef.current!==userId)throw new Error('A sessão mudou durante a sincronização.');
    const reconciliation=reconcileTopicAttemptRows(rows,existing.data||[]);
    if(reconciliation.missingRows.length){
     const payload=buildTopicAttemptInsertRows(reconciliation.missingRows,userId);
     const inserted=await supabase.from('question_attempts').insert(payload);
     if(inserted.error)throw inserted.error;
     reconciliation.missingRows.forEach(row=>syncedKeys.add(getTopicAttemptKey(row)));
    }
    reconciliation.syncedKeys.forEach(key=>syncedKeys.add(key));
   }
   const reconciled=await mutateUserQueue(localStorage,key,userId,(latest)=>removeSyncedTopicAttemptRows(latest,syncedKeys),{ownerField:'user_id'});
   if(!reconciled.ok)throw new Error('Não foi possível atualizar a fila local após a sincronização.');
  }catch(error){
   if(activeUserIdRef.current===userId)setError('Há tentativas de exercícios preservadas neste dispositivo. A sincronização será tentada novamente quando a conexão estiver disponível: '+(error?.message||'erro inesperado'));
  }finally{syncingTopicAttemptUsers.current.delete(userId);}
  });
 }
 async function syncPendingTopicProgress(userId=session?.user?.id){
  if(!userId||!supabase||!navigator.onLine||activeUserIdRef.current!==userId)return;
  return runUserQueueTask(userId,'topic-progress-sync',async()=>{
  if(activeUserIdRef.current!==userId||syncingTopicProgressUsers.current.has(userId))return;
  syncingTopicProgressUsers.current.add(userId);
  const key='banestes-topic-progress-outbox-'+userId;
  try{
   while(activeUserIdRef.current===userId&&navigator.onLine){
    const pending=normalizeTopicProgressOutbox(readStoredJson(localStorage,key,[]),userId);
    if(!pending.length)break;
    const batch=pending.slice(0,100);
    const payload=batch.map(({user_id,topic_id,status,last_studied_at})=>({user_id,topic_id,status,last_studied_at}));
    const {error}=await supabase.from('topic_progress').upsert(payload,{onConflict:'user_id,topic_id'});
    if(error)throw error;
    const reconciled=await mutateUserQueue(localStorage,key,userId,(latest)=>removeSyncedTopicProgressRows(latest,batch),{ownerField:'user_id'});
    if(!reconciled.ok)throw new Error('Não foi possível atualizar a fila local após a sincronização.');
    if(activeUserIdRef.current===userId){
     setTopicProgressRows(current=>{
      const byTopic=new Map(current.map(row=>[row.topic_id,row]));
      batch.forEach(row=>byTopic.set(row.topic_id,{topic_id:row.topic_id,status:row.status,last_studied_at:row.last_studied_at}));
      return [...byTopic.values()];
     });
    }
   }
  }catch(error){
   if(activeUserIdRef.current===userId)setError('O progresso foi mantido neste dispositivo. A sincronização será tentada novamente quando a conexão estiver disponível: '+(error?.message||'erro inesperado'));
  }finally{
   syncingTopicProgressUsers.current.delete(userId);
  }
  });
 }
 useEffect(()=>{
  if(!session||!supabase)return;
  const userId=session.user.id;
  const retry=()=>{if(!navigator.onLine)return;void syncPendingMockExams(userId);void syncPendingTopicAttempts(userId);void syncPendingTopicProgress(userId);};
  retry();
  window.addEventListener('online',retry);
  return()=>window.removeEventListener('online',retry);
 },[session?.user?.id]);
  useEffect(()=>{if(!userId||!supabase){setLoadedUserId(null);setLoading(false);return;}let active=true;setLoadedUserId(null);setOptionExplanationsLoadedUserId(null);setLoading(true);setError('');setPendingMockSync(false);setMockQuestions([]);setMockAnswers({});setMockConfidence({});setMockReviewFlags({});setMockFocusMode(false);setMockStartedAt(null);setMockOwnerId(null);setMockHistory([]);setMockErrors([]);setPerformanceAttempts([]);setStudySessions([]);setBriefings([]);setTopicQuestions([]);setSubjects([]);setTopics([]);setMaterials([]);setDone({});setTopicProgressRows([]);setCycleState({cursor:0,reviewedAtByTopic:{}});setQuizAnswers(normalizeTopicQuizAnswers(readStoredJson(localStorage,'banestes-topic-quiz-answers-'+userId,{})));setQuizResults(normalizeTopicQuizResults(readStoredJson(localStorage,'banestes-topic-quiz-results-'+userId,{})));setTopicStages(readStoredJson(localStorage,'banestes-topic-study-stage-'+session.user.id,{}));setSelected(null);setExpanded({});setPage('home');const localAttemptsSnapshot=readStoredJson(localStorage,'banestes-local-question-attempts-'+session.user.id,[]);const pendingMockAttemptsSnapshot=readMockExamOutbox(localStorage,userId).flatMap(record=>(record.attempts||[]).map(row=>({...row,source:'mock-offline'})));(async()=>{const [s,t,m,b,q,p,sessionRows,attemptRows]=await Promise.all([supabase.from('subjects').select('*').eq('is_published',true).order('sort_order'),supabase.from('topics').select('*').eq('is_published',true).order('sort_order'),supabase.from('source_materials').select('id,title,source_type,publisher,edition,file_name,page_count,access_scope,storage_path,notes').order('created_at',{ascending:false}),supabase.from('market_briefings').select('id,slug,title,section,content_md,key_facts,exam_focus,source_name,source_url,source_published_at,verified_at').eq('is_current',true).order('sort_order'),fetchAllPublishedQuestions(supabase),supabase.from('topic_progress').select('topic_id,status,last_studied_at').eq('user_id',session.user.id),fetchAllStudySessions(supabase,session.user.id),fetchAllQuestionAttempts(supabase,session.user.id)]);if(!active||activeUserIdRef.current!==userId)return;if(s.error||t.error){setError(s.error?.message||t.error?.message);setLoadedUserId(userId);setLoading(false);return;}const queryErrors=[m,b,q,p,sessionRows,attemptRows].filter(x=>x.error).map(x=>x.error.message);if(queryErrors.length)setError('Algumas informações não puderam ser carregadas: '+queryErrors.join(' · '));setSubjects(s.data||[]);setTopics(t.data||[]);setMaterials(m.data||[]);setBriefings(b.data||[]);setTopicQuestions(q.data||[]);setPerformanceAttempts(mergePerformanceAttempts([...localAttemptsSnapshot,...pendingMockAttemptsSnapshot],attemptRows.data||[],userId).sort((a,b)=>Date.parse(b.attempted_at)-Date.parse(a.attempted_at)));setTopicProgressRows(p.data||[]);const restoredCycle=readStoredJson(localStorage,'banestes-study-cycle-'+userId,{cursor:0,reviewedAtByTopic:{}});cycleStateRef.current=restoredCycle;setCycleState(restoredCycle);setStudySessions(sessionRows.data||[]);const examRows={data:(sessionRows.data||[]).filter(row=>row.session_type==='simulated_exam'),error:sessionRows.error};const key='banestes-progress-'+session.user.id;const localDone=readStoredJson(localStorage,key,{});const remoteRows=p.data||[];const validTopicIds=new Set((t.data||[]).map(topic=>topic.id));const progressOutboxKey='banestes-topic-progress-outbox-'+userId;let progressOutbox=normalizeTopicProgressOutbox(readStoredJson(localStorage,progressOutboxKey,[]),userId,validTopicIds);const remoteIds=new Set(remoteRows.map(row=>row.topic_id));for(const [topicId,isDone] of Object.entries(localDone)){if(validTopicIds.has(topicId)&&typeof isDone==='boolean'&&!remoteIds.has(topicId)&&!progressOutbox.some(row=>row.topic_id===topicId)){progressOutbox=queueTopicProgressUpdate(progressOutbox,userId,topicId,isDone);}}writeStoredJson(localStorage,progressOutboxKey,progressOutbox);const mergedDone=mergeTopicProgressState(localDone,remoteRows,progressOutbox,userId,validTopicIds);doneRef.current=mergedDone;setDone(mergedDone);const progressByTopic=new Map(remoteRows.map(row=>[row.topic_id,row]));progressOutbox.forEach(row=>progressByTopic.set(row.topic_id,{topic_id:row.topic_id,status:row.status,last_studied_at:row.last_studied_at}));setTopicProgressRows([...progressByTopic.values()]);const localHistory=readStoredJson(localStorage,'banestes-mock-history-'+session.user.id,[]);
const remoteHistory=(examRows.data||[]).map(row=>{let details={};try{details=JSON.parse(row.notes||'{}');}catch{}return {...details,id:row.id,date:row.started_at,durationSeconds:row.duration_seconds};});
const mergedHistory=[...remoteHistory,...localHistory.filter(item=>!remoteHistory.some(remote=>remote.id===item.id||remote.clientExamId===item.id))].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,20);
setMockHistory(mergedHistory);setMockErrors(readStoredJson(localStorage,'banestes-mock-errors-'+session.user.id,[]));setDiagnosticAttempts(readStoredJson(localStorage,'trilora-diagnostic-attempts-'+session.user.id,[]));setReviewAttempts(readStoredJson(localStorage,'trilora-review-attempts-'+session.user.id,[]));const draft=readStoredJson(localStorage,'banestes-mock-draft-'+session.user.id,null);if(isValidMockDraft(draft)){setMockQuestions(draft.questions);setMockAnswers(draft.answers);setMockStartedAt(draft.startedAt||new Date().toISOString());mockQuestionTimingRef.current=createQuestionTimingState(draft.questionTimings||{});setMockQuestionTimings({...mockQuestionTimingRef.current.elapsedMsByIndex});mockVisibleQuestionIndexesRef.current=new Set();setMockCurrentIndex(getMockDraftCurrentIndex(draft));const marks=readMockDraftMarks(draft);setMockConfidence(marks.confidence);setMockReviewFlags(marks.reviewFlags);setMockOwnerId(session.user.id);setMockFinished(false);}else{setMockQuestions([]);setMockAnswers({});setMockStartedAt(null);mockQuestionTimingRef.current=createQuestionTimingState();setMockQuestionTimings({});mockVisibleQuestionIndexesRef.current=new Set();setMockCurrentIndex(0);setMockConfidence({});setMockReviewFlags({});setMockFocusMode(false);setMockOwnerId(session.user.id);setMockFinished(false);}setLoadedUserId(userId);setLoading(false);if(progressOutbox.length)void syncPendingTopicProgress(userId);if(readMockExamOutbox(localStorage,userId).length)await syncPendingMockExams(userId);})();return()=>{active=false;};},[userId]);
 useEffect(()=>{if(!mockStartedAt||!mockQuestions.length||mockFinished)return;const tick=()=>setMockRemainingSeconds(remainingExamSeconds(mockStartedAt));tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer);},[mockStartedAt,mockQuestions.length,mockFinished]);
 useEffect(()=>{
  if(page!=='mock'||!mockStartedAt||!mockQuestions.length||mockFinished||typeof IntersectionObserver==='undefined')return;
  const commit=(next)=>{mockQuestionTimingRef.current=next;setMockQuestionTimings({...next.elapsedMsByIndex});};
  const observer=new IntersectionObserver(entries=>{
   if(document.visibilityState!=='visible')return;
   const mostVisible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
   if(mostVisible){const visibleIndex=Number(mostVisible.target.dataset.mockQuestionIndex);if(Number.isInteger(visibleIndex))setMockCurrentIndex(visibleIndex);}
   for(const entry of entries){
    const index=Number(entry.target.dataset.mockQuestionIndex);
    if(!Number.isInteger(index))continue;
    const visible=entry.isIntersecting&&entry.intersectionRatio>=0.5;
    if(visible)mockVisibleQuestionIndexesRef.current.add(index);
    else mockVisibleQuestionIndexesRef.current.delete(index);
    commit(updateQuestionVisibility(mockQuestionTimingRef.current,index,visible,performance.now()));
   }
  },{threshold:[0,0.5,1]});
  document.querySelectorAll('[data-mock-question-index]').forEach(element=>observer.observe(element));
  const checkpoint=setInterval(()=>{const now=performance.now();const paused=pauseQuestionTimers(mockQuestionTimingRef.current,now);const visibleIndexes=document.visibilityState==='visible'?mockVisibleQuestionIndexesRef.current:new Set();commit(resumeQuestionTimers(paused,visibleIndexes,now));},5000);
  const onVisibilityChange=()=>{
   const now=performance.now();
   if(document.visibilityState==='hidden')commit(pauseQuestionTimers(mockQuestionTimingRef.current,now));
   else commit(resumeQuestionTimers(mockQuestionTimingRef.current,mockVisibleQuestionIndexesRef.current,now));
  };
  document.addEventListener('visibilitychange',onVisibilityChange);
  return()=>{
   observer.disconnect();
   clearInterval(checkpoint);
   document.removeEventListener('visibilitychange',onVisibilityChange);
   commit(pauseQuestionTimers(mockQuestionTimingRef.current,performance.now()));
  };
 },[page,mockStartedAt,mockQuestions.length,mockFinished]);

 useEffect(()=>{if(mockOwnerId!==userId||!mockStartedAt||mockQuestions.length!==70||mockFinished||mockRemainingSeconds!==0)return;void finishMockExam();},[mockOwnerId,userId,mockStartedAt,mockQuestions.length,mockFinished,mockRemainingSeconds]);
 useEffect(()=>{if(!userId)return;const saved=readStoredJson(localStorage,'banestes-adaptive-plan-'+userId,{targetHours:63,maxDailyMinutes:120,capacityMode:'auto',targetMode:'auto'});setAdaptiveTargetHours(Math.max(1,Math.min(300,Number(saved.targetHours)||63)));setAdaptiveMaxDailyMinutes(Math.max(30,Math.min(600,Number(saved.maxDailyMinutes)||120)));setAdaptiveCapacityMode(saved.capacityMode==='manual'?'manual':'auto');setAdaptiveTargetMode(saved.targetMode==='manual'?'manual':'auto');},[userId]);
 const grouped=useMemo(()=>subjects.map(s=>({...s,items:topics.filter(t=>t.subject_id===s.id&&!String(t?.title||'').toLowerCase().includes('conteúdo programático do edital'))})),[subjects,topics]);
 const {performanceDashboard}=usePerformance({userId,topics,subjects,topicQuestions,performanceAttempts,done,mockHistory,studySessions});
 const studyCycle=useMemo(()=>buildStudyCycle({topics,subjects,questions:topicQuestions,attempts:performanceAttempts,completed:done,progress:topicProgressRows,reviewState:cycleState,cursor:cycleState.cursor}),[topics,subjects,topicQuestions,performanceAttempts,done,topicProgressRows,cycleState]);
  const masteryMap=useMemo(()=>buildMasteryMap({topics,subjects,questions:topicQuestions,attempts:performanceAttempts}),[topics,subjects,topicQuestions,performanceAttempts]);
 const dailyPlanErrorCounts=useMemo(()=>{
  const entries=buildErrorNotebookEntries({userId,attempts:performanceAttempts,questions:topicQuestions,topics,subjects,diagnostics:diagnosticAttempts,reviewAttempts,mockSessions:studySessions,legacyMockErrors:mockErrors});
  const cutoff=Date.now()-90*24*60*60*1000;
  return entries.reduce((counts,entry)=>{
   const timestamp=Date.parse(entry.date||'');
   if(entry.topicId&&Number.isFinite(timestamp)&&timestamp>=cutoff&&timestamp<=Date.now())counts[entry.topicId]=(counts[entry.topicId]||0)+1;
   return counts;
  },{});
 },[userId,performanceAttempts,topicQuestions,topics,subjects,diagnosticAttempts,reviewAttempts,studySessions,mockErrors]);
 const mark=(id)=>{
  if(!userId)return;
  const next=toggleProgressState(doneRef.current,id);
  const nextValue=next[id];
  doneRef.current=next;
  setDone(previous=>({...previous,[id]:nextValue}));
  writeStoredJson(localStorage,'banestes-progress-'+userId,next);
  const queueKey='banestes-topic-progress-outbox-'+userId;
  void mutateUserQueue(localStorage,queueKey,userId,(current)=>queueTopicProgressUpdate(current,userId,id,nextValue),{ownerField:'user_id'}).then(saved=>{
   if(!saved.ok){if(activeUserIdRef.current===userId)setError('O progresso foi atualizado na tela, mas o navegador não permitiu salvar a fila local.');return;}
   void syncPendingTopicProgress(userId);
  });
 };
 const saveCycleState=(nextOrUpdater)=>{
  if(!userId)return;
  const next=typeof nextOrUpdater==='function'?nextOrUpdater(cycleStateRef.current):nextOrUpdater;
  cycleStateRef.current=next;
  setCycleState(()=>next);
  const saved=writeStoredJson(localStorage,'banestes-study-cycle-'+userId,next);
  if(!saved)setError('O estado da revisão foi atualizado nesta sessão, mas não pôde ser salvo neste dispositivo.');
  return saved;
 };
 const startTopicReview=(topicId,subjectId)=>{setQuizAnswers(current=>({...current,[topicId+':review']:{}}));setQuizResults(current=>({...current,[topicId+':review']:null}));setTopicStage(topicId,'review');openStudyTopic(topicId,subjectId);};
 const openStudyTopic=(topicId,subjectId)=>{setSelected(subjectId);setPage('subjects');setExpanded({[subjectId]:true,['topic-'+topicId]:true});};
 const closeStudyTopic=()=>setExpanded(selected?{[selected]:true}:{});
 const total=topics.length,completed=topics.filter(t=>done[t.id]).length;
 const todayKey=getLocalDateKey(todayDate);
 useEffect(()=>{
  let timer;
  const refreshLocalDay=()=>{
   const now=new Date();
   setTodayDate(current=>getLocalDateKey(current)===getLocalDateKey(now)?current:now);
   clearTimeout(timer);
   timer=setTimeout(refreshLocalDay,getMsUntilNextLocalDay(now));
  };
  const refreshOnFocus=()=>refreshLocalDay();
  const refreshOnVisibility=()=>{if(document.visibilityState==='visible')refreshLocalDay();};
  refreshLocalDay();
  window.addEventListener('focus',refreshOnFocus);
  document.addEventListener('visibilitychange',refreshOnVisibility);
  return()=>{clearTimeout(timer);window.removeEventListener('focus',refreshOnFocus);document.removeEventListener('visibilitychange',refreshOnVisibility);};
 },[]);
 const isToday=(value)=>{if(!value)return false;const date=new Date(value);return Number.isFinite(date.getTime())&&[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')===todayKey;};
 const todayAttempts=performanceAttempts.filter(item=>isToday(item.attempted_at)&&(!Object.prototype.hasOwnProperty.call(item,'selected_option')||(item.selected_option!=null&&String(item.selected_option).trim()!=='')));
 const todayCorrect=todayAttempts.filter(item=>item.is_correct===true).length;
 const todayAccuracy=todayAttempts.length?Math.round(todayCorrect/todayAttempts.length*100):null;
 const todayStudyRows=studySessions.filter(item=>item.session_type==='study'&&isToday(item.started_at));
 const todayStudyMinutes=Math.round(todayStudyRows.reduce((sum,item)=>sum+Math.max(0,Number(item.duration_seconds)||0),0)/60);
 const todayReviews=Object.entries(cycleState.reviewedAtByTopic||{}).filter(([,value])=>isToday(value));
 const dailyGoalMinutes=Math.max(1,Number(session?.user?.user_metadata?.daily_study_goal_minutes)||120);
 const dailyGoalProgress=Math.min(100,Math.round(todayStudyMinutes/dailyGoalMinutes*100));
 const adaptivePlanConfigKey='banestes-adaptive-plan-'+(session?.user?.id||'');
 const autoDailyCapacity=useMemo(()=>calculateAdaptiveDailyCapacity({sessions:studySessions,today:todayDate,defaultMinutes:120}),[studySessions,todayKey]);const effectiveMaxDailyMinutes=resolveAdaptiveDailyCapacity({mode:adaptiveCapacityMode,automaticMinutes:autoDailyCapacity,manualMinutes:adaptiveMaxDailyMinutes,fallbackMinutes:120});const automaticTargetHours=useMemo(()=>calculateAdaptiveTargetHours({sessions:studySessions,today:todayDate,maxDailyMinutes:effectiveMaxDailyMinutes,deadline:'2027-01-23',startDate:'2026-12-13'}),[studySessions,effectiveMaxDailyMinutes,todayKey]);const effectiveTargetHours=adaptiveTargetMode==='auto'?automaticTargetHours:adaptiveTargetHours;const adaptiveStudyPlan=useMemo(()=>calculateAdaptiveStudyPlan({targetHours:effectiveTargetHours,maxDailyMinutes:effectiveMaxDailyMinutes,sessions:studySessions,today:todayDate,deadline:'2027-01-23',startDate:'2026-12-13'}),[effectiveTargetHours,effectiveMaxDailyMinutes,studySessions,todayKey]);
 const adaptiveSchedule=useMemo(()=>{const pending=intensivePlan.filter(day=>day.date>=todayKey||day.ids.some(id=>!done[id]));return pending.map((day,index)=>{const date=new Date(todayDate.getFullYear(),todayDate.getMonth(),todayDate.getDate()+index,12);const dateValue=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');return {...day,adjustedDate:dateValue,overdue:day.date<todayKey};});},[done,todayKey]);

 useEffect(()=>{if(!userId||loadedUserId!==userId)return;writeStoredJson(localStorage,'banestes-topic-quiz-answers-'+userId,quizAnswers);writeStoredJson(localStorage,'banestes-topic-quiz-results-'+userId,quizResults);},[userId,loadedUserId,quizAnswers,quizResults]);
 useEffect(()=>{if(!session||mockOwnerId!==session.user.id||!mockQuestions.length||mockFinished)return;writeStoredJson(localStorage,'banestes-mock-draft-'+session.user.id,{questions:mockQuestions,answers:mockAnswers,startedAt:mockStartedAt||new Date().toISOString(),questionTimings:mockQuestionTimings,currentIndex:mockCurrentIndex,confidence:mockConfidence,reviewFlags:mockReviewFlags});},[session,mockOwnerId,mockQuestions,mockAnswers,mockFinished,mockStartedAt,mockQuestionTimings,mockCurrentIndex,mockConfidence,mockReviewFlags]);
 const setTopicStage=(topicId,stage)=>setTopicStages(previous=>{const next={...previous,[topicId]:stage};writeStoredJson(localStorage,'banestes-topic-study-stage-'+session.user.id,next);return next;});
 async function finishTopicQuiz(topic,quiz,answers,stage='diagnostic'){
  const ownerId=session?.user?.id;
  if(!ownerId||activeUserIdRef.current!==ownerId)return;
  const date=new Date().toISOString();
  const result={score:quiz.filter((question,index)=>answers[index]===question.correct).length};
  const resultKey=topic.id+':'+stage;
  // The diagnostic is formative: persist answers locally for targeted theory,
  // but do not add its results to scored performance or spaced-review metrics.
  if(stage==='diagnostic'){
    const diagnosticRows=quiz.map((question,index)=>({id:crypto.randomUUID(),user_id:ownerId,topic_id:topic.id,question_id:String(question.id??index),selected_option:Number.isInteger(answers[index])?'ABCDE'[answers[index]]:null,is_correct:answers[index]===question.correct,attempted_at:date,source:'diagnostic',question:{prompt:question.text,options:question.options,correct_option:'ABCDE'[question.correct],explanation:question.explanation||'',option_explanations:question.optionExplanations||null,source_reference:question.sourceReference||''}}));
    const diagnosticKey='trilora-diagnostic-attempts-'+ownerId;
    const previous=readStoredJson(localStorage,diagnosticKey,[]);
    const next=[...diagnosticRows,...previous].slice(0,1000);
    if(!writeStoredJson(localStorage,diagnosticKey,next)){if(activeUserIdRef.current===ownerId)setError('O diagnóstico foi corrigido, mas não foi possível salvar seu histórico formativo neste dispositivo.');return;}
    if(activeUserIdRef.current===ownerId){setDiagnosticAttempts(next);setQuizResults(previous=>({...previous,[resultKey]:result}));}
    return;
   }
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  let attemptsPersisted=true;
  const rows=quiz.flatMap((question,index)=>uuid.test(String(question.id||''))?[{user_id:ownerId,question_id:question.id,selected_option:Number.isInteger(answers[index])?'ABCDE'[answers[index]]:null,is_correct:answers[index]===question.correct,attempted_at:date}]:[]);
  const localRows=quiz.flatMap((question,index)=>uuid.test(String(question.id||''))?[]:[{id:crypto.randomUUID(),user_id:ownerId,topic_id:topic.id,question_id:String(question.id??index),selected_option:Number.isInteger(answers[index])?'ABCDE'[answers[index]]:null,is_correct:answers[index]===question.correct,attempted_at:date,source:stage==='review'?'review':'local-practice',question:{prompt:question.text,options:question.options,correct_option:'ABCDE'[question.correct],explanation:question.explanation||'',option_explanations:question.optionExplanations||null,source_reference:question.sourceReference||''}}]);
  if(localRows.length){
   const key='banestes-local-question-attempts-'+ownerId;
   const queued=await appendUserQueueItems(localStorage,key,ownerId,localRows,{ownerField:'user_id',maxItems:Number.MAX_SAFE_INTEGER});
   if(queued.ok&&activeUserIdRef.current===ownerId)setPerformanceAttempts(previous=>[...localRows,...previous]);
   else {attemptsPersisted=false;if(activeUserIdRef.current===ownerId)setError('Não foi possível preservar as tentativas locais no navegador.');}
  }
  if(rows.length){
   try{
    if(!supabase)throw new Error('Conexão com o banco indisponível.');
    const {error:attemptError}=await supabase.from('question_attempts').insert(rows);
    if(attemptError)throw attemptError;
    if(activeUserIdRef.current===ownerId)setPerformanceAttempts(previous=>[...rows,...previous]);
   }catch(attemptError){
    const offlineRows=rows.map(row=>({...row,id:crypto.randomUUID(),topic_id:topic.id,source:stage==='review'?'review-offline':'local-practice-offline'}));
    const key='banestes-local-question-attempts-'+ownerId;
    const saved=await appendUserQueueItems(localStorage,key,ownerId,offlineRows,{ownerField:'user_id',maxItems:Number.MAX_SAFE_INTEGER});
    if(saved.ok&&activeUserIdRef.current===ownerId){
     setPerformanceAttempts(current=>[...offlineRows,...current]);
     if(activeUserIdRef.current===ownerId)setError('Resultado corrigido. A conexão falhou e as tentativas foram preservadas somente neste dispositivo; elas ainda não foram sincronizadas com sua conta. '+(attemptError?.message||''));
    }else{
     attemptsPersisted=false;
     if(activeUserIdRef.current===ownerId)setError('Resultado corrigido, mas não foi possível preservar as tentativas no navegador. Não feche esta página até recuperar a conexão.');
    }
   }
  }
  if(!attemptsPersisted)return;
  if(activeUserIdRef.current===ownerId)setQuizResults(previous=>({...previous,[resultKey]:result}));
  if(stage==='review'&&activeUserIdRef.current===ownerId){
   if(attemptsPersisted){
    const reviewResult=recordTopicReviewResult(cycleStateRef.current,topic.id,{accuracy:Math.round(result.score/quiz.length*100),total:quiz.length,correct:result.score,reviewedAt:date});
    if(reviewResult.scheduled)saveCycleState(reviewResult.state);
   }else setError('A revisão foi corrigida, mas não foi possível salvar todas as tentativas. A próxima revisão não foi agendada.');
   const reviewRows=quiz.map((question,index)=>({id:crypto.randomUUID(),user_id:ownerId,topic_id:topic.id,question_id:String(question.id??index),selected_option:Number.isInteger(answers[index])?'ABCDE'[answers[index]]:null,is_correct:answers[index]===question.correct,attempted_at:date,source:'review',question:{prompt:question.text,options:question.options,correct_option:'ABCDE'[question.correct],explanation:question.explanation||'',option_explanations:question.optionExplanations||null,source_reference:question.sourceReference||''}}));
   const reviewSaved=await appendUserQueueItems(localStorage,'trilora-review-attempts-'+ownerId,ownerId,reviewRows,{ownerField:'user_id',maxItems:1000});
   if(reviewSaved.ok&&activeUserIdRef.current===ownerId)setReviewAttempts(current=>[...reviewRows,...current].slice(0,1000));
   else if(activeUserIdRef.current===ownerId)setError('A revisão foi corrigida, mas seu histórico detalhado não pôde ser salvo neste dispositivo.');
  }
 }
 function navigateMockQuestion(index){setMockCurrentIndex(index);const element=document.getElementById('mock-question-'+index);if(!element)return;const reduceMotion=preferences.reduceMotion||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;element.scrollIntoView({behavior:reduceMotion?'auto':'smooth',block:'start'});element.focus({preventScroll:true});}
 async function finishMockExam(){
  if(finishMockExamLock.current||mockFinished||mockQuestions.length!==70)return;
  finishMockExamLock.current=true;
  const date=new Date().toISOString();
  const score=calculateWeightedScore(mockQuestions,mockAnswers);
  const breakdown=calculateSubjectBreakdown(mockQuestions,mockAnswers);
  const durationSeconds=Math.max(0,Math.min(EXAM_DURATION_SECONDS,Math.floor((Date.parse(date)-Date.parse(mockStartedAt||date))/1000)));
  const answered=mockQuestions.reduce((count,_,index)=>count+(Number.isInteger(mockAnswers[index])?1:0),0);const result={id:crypto.randomUUID(),date,correct:score.correct,total:score.total,answered,incorrect:answered-score.correct,unanswered:score.total-answered,weighted:score.score,earnedWeight:score.earnedWeight,maxWeight:score.maxWeight,durationSeconds,subjectBreakdown:breakdown,topicBreakdown:calculateTopicBreakdown(mockQuestions,mockAnswers)};const timingResult=finalizeQuestionTimings(mockQuestionTimingRef.current,performance.now(),mockQuestions,mockAnswers);mockQuestionTimingRef.current=timingResult.state;setMockQuestionTimings({...timingResult.state.elapsedMsByIndex});result.questionTimings=timingResult.questionTimings;result.averageSecondsPerQuestion=timingResult.averageSecondsPerQuestion;result.timedQuestionCount=timingResult.timedQuestionCount;
  const wrong=buildMockErrorEntries(mockQuestions,mockAnswers,date);
  const errors=[...wrong,...mockErrors].slice(0,200);
  const attempts=buildQuestionAttemptRows(mockQuestions,mockAnswers,session.user.id,date,timingResult.questionTimings);
  let record;
  try{
   record=createMockExamSyncRecord({result,userId:session.user.id,startedAt:mockStartedAt||date,endedAt:date,durationSeconds,attempts});
  }catch(e){
   finishMockExamLock.current=false;
   setError('Não foi possível preparar a sincronização do simulado: '+(e?.message||'erro inesperado'));
   return;
  }
  const queued=await upsertUserQueueItem(localStorage,mockExamOutboxKey(session.user.id),session.user.id,record,{ownerField:'userId'});
  if(!queued.ok){
   finishMockExamLock.current=false;
   setError('Não foi possível guardar a fila de sincronização no navegador. O resultado continua visível nesta sessão; não feche a página até resolver o armazenamento local.');
   return;
  }
  if(activeUserIdRef.current!==session.user.id)return;
  // Publish the local history and error notebook only after the complete sync
  // record is safely in the outbox. A storage failure must not leave a
  // half-finalized exam that can be submitted again as a second result.
  const history=[result,...mockHistory].slice(0,20);
  setMockHistory(history);
  writeStoredJson(localStorage,'banestes-mock-history-'+session.user.id,history);
  setMockErrors(errors);
  writeStoredJson(localStorage,'banestes-mock-errors-'+session.user.id,errors);
  const offlinePerformanceRows=attempts.map(row=>({...row,source:'mock-offline'}));
  setPerformanceAttempts(previous=>dedupePerformanceAttempts([...offlinePerformanceRows,...previous],session.user.id).sort((a,b)=>Date.parse(b.attempted_at)-Date.parse(a.attempted_at)));
  try{localStorage.removeItem('banestes-mock-draft-'+session.user.id);}catch{}
  setMockFinished(true);
  setPendingMockSync(true);
  await syncPendingMockExams(session.user.id);
 }
  function toggleExclusiveExpanded(key,parentKey=null){setExpanded(previous=>{if(previous[key])return parentKey?{[parentKey]:true}:{};return parentKey?{[parentKey]:true,[key]:true}:{[key]:true};});}
 async function openMaterial(m){if(m.storage_path){const tab=window.open('about:blank','_blank');if(!tab){setError('O navegador bloqueou a nova aba. Permita pop-ups para abrir o material.');return;}try{const {data,error}=await supabase.storage.from('private-study-materials').createSignedUrl(m.storage_path,3600);if(error){tab.close();setError('Não foi possível abrir o arquivo: '+error.message);return;}tab.location.href=data.signedUrl;}catch(e){tab.close();setError('Falha ao abrir o material: '+(e?.message||'erro inesperado'));}}else if(m.notes?.includes('https://')){const u=m.notes.match(/https:\/\/[^\s]+/)?.[0];if(u)window.open(u,'_blank','noopener,noreferrer');else setError('Material cadastrado sem arquivo acessível.');}else setError('Este material ainda não possui arquivo vinculado.');}
 const openStudyTopicRecord=findOpenStudyTopic(expanded,topics);
 const openStudySubject=openStudyTopicRecord?grouped.find(subject=>subject.id===openStudyTopicRecord.subject_id):grouped.find(subject=>subject.id===selected)||null;
 const dueReviewCount=(studyCycle.dueReviews||[]).length;
 const sidebarSubject=page==='subjects'?openStudySubject:null;
 const studyZenTheory=page==='subjects'&&Boolean(openStudyTopicRecord)&&studyAreaMode(normalizeTopicStudyStage(topicStages[openStudyTopicRecord.id]))==='theory';
 useEffect(()=>{if(!studyZenTheory)setStudyDrawerOpen(false);},[studyZenTheory]);
 if(!session)return <React.Suspense fallback={<p className="muted" role="status">Carregando acesso...</p>}><LandingPage email={email} setEmail={setEmail} password={password} setPassword={setPassword} authBusy={authBusy} authError={authError} authNotice={authNotice} error={error} signIn={signIn} signUp={signUp} canSignIn={Boolean(supabase)}/></React.Suspense>;
 return <div className={(mobile?"app mobile-menu-open":"app")+(sidebarCollapsed&&!mobile?" sidebar-collapsed":"")+(studyZenTheory?" study-zen-open":"")} data-page={page} data-palette={preferences.palette} data-mode={preferences.mode} data-font-size={preferences.fontSize} data-density={preferences.density} data-reduced-motion={preferences.reduceMotion?'true':'false'}>{mobile&&<button className="sidebar-backdrop" type="button" tabIndex={-1} aria-hidden="true" aria-label="Fechar menu" onClick={()=>setMobile(false)}/>}<aside ref={mobileSidebarRef} className={mobile?'sidebar show':'sidebar'} role={mobile?'dialog':undefined} aria-modal={mobile?'true':undefined} aria-label="Menu de navegação"><div className="brand"><div className="brand-mark"><TriloraSymbol /></div><div><b>Trilora</b><small>Preparação para concursos</small></div><button type="button" className="icon-btn sidebar-collapse-btn" aria-label={sidebarCollapsed?'Expandir barra lateral':'Recolher barra lateral'} title={sidebarCollapsed?'Expandir barra lateral':'Recolher barra lateral'} onClick={toggleSidebarCollapsed}>{sidebarCollapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button><button type="button" className="icon-btn mobile-close" aria-label="Fechar menu" onClick={()=>setMobile(false)}><X/></button></div><div className="sidebar-navigation"><div className="nav-label">PLATAFORMA</div><button className={page==='home'?'nav active':'nav'} title="Visão geral" aria-label="Visão geral" onClick={()=>{setPage('home');setMobile(false)}}><LayoutDashboard/><span>Visão geral</span></button><button className={page==='subjects'?'nav active':'nav'} title="Área de Estudos" aria-label="Área de Estudos" onClick={()=>{setPage('subjects');setExpanded({});setMobile(false)}}><BookOpen/><span>Área de Estudos</span></button><button className={page==='plan'?'nav active':'nav'} title="Trilha de estudo" aria-label="Trilha de estudo" onClick={()=>{setPage('plan');setMobile(false)}}><Clock3/><span>Trilha de estudo</span></button><button className={page==='errors'?'nav active':'nav'} title="Revisões" aria-label="Revisões" onClick={()=>{setPage('errors');setMobile(false)}}><ClipboardList/><span>Revisões</span>{dueReviewCount>0&&<span className="nav-count">{dueReviewCount}</span>}</button><button className={page==='mock'?'nav active':'nav'} title="Simulado FCC" aria-label="Simulado FCC" onClick={()=>{setPage('mock');setMobile(false)}}><ClipboardList/><span>Simulado FCC</span></button><button className={page==='evolution'?'nav active':'nav'} title="Desempenho" aria-label="Desempenho" onClick={()=>{setPage('evolution');setMobile(false)}}><LayoutDashboard/><span>Desempenho</span></button><button className={page==='mastery'?'nav active':'nav'} title="Mapa de domínio" aria-label="Mapa de domínio" onClick={()=>{setPage('mastery');setMobile(false)}}><GraduationCap/><span>Mapa de domínio</span></button><button className={page==='library'?'nav active':'nav'} title="Biblioteca de materiais" aria-label="Biblioteca de materiais" onClick={()=>{setPage('library');setMobile(false)}}><Library/><span>Biblioteca de materiais</span></button>{sidebarSubject&&<div className="sidebar-topic-list"><div className="nav-label">{sidebarSubject.name}</div>{sidebarSubject.items.map(topic=><button type="button" key={topic.id} className={(openStudyTopicRecord?.id===topic.id?'is-current ':'')+(done[topic.id]?'is-done':'')} title={topic.title} aria-label={topic.title} aria-current={openStudyTopicRecord?.id===topic.id?'page':undefined} onClick={()=>{openStudyTopic(topic.id,sidebarSubject.id);setMobile(false);}}><span className="topic-dot">{done[topic.id]?<Check size={11}/>:null}</span><span>{topic.title}</span></button>)}<div className="nav-label">Outras disciplinas</div>{grouped.filter(subject=>subject.id!==sidebarSubject.id).map(subject=><button type="button" key={subject.id} className="nav" title={subject.name} onClick={()=>{setSelected(subject.id);setPage('subjects');setExpanded({[subject.id]:true});setMobile(false);}}><BookOpen/><span>{subject.name}</span></button>)}</div>}<div className="nav-label settings-nav-label">PREFERÊNCIAS</div><button className={page==='settings'?'nav active':'nav'} title="Configurações" aria-label="Configurações" onClick={()=>{setPage('settings');setMobile(false)}}><Settings/><span>Configurações</span></button><button type="button" className="nav intelligence-teaser" title="TRILORA Intelligence" aria-label="TRILORA Intelligence. Em breve" onClick={()=>{setMobile(false);setShowIntelligenceSoon(true);}} aria-haspopup="dialog"><Sparkles/><span>TRILORA Intelligence</span><span className="intelligence-teaser-indicator"><Compass size={14}/><small>Em breve</small></span></button></div><div className="side-bottom"><Pomodoro key={session.user.id} menuOpen={mobile} collapsed={sidebarCollapsed&&!mobile} studyDrawerOpen={studyZenTheory&&studyDrawerOpen} userId={session.user.id} subjects={subjects} supabase={supabase} initialGoalMinutes={session.user.user_metadata?.daily_study_goal_minutes||120} onSessionSaved={row=>setStudySessions(previous=>mergeStudySessionRows(previous,row))}/><div className="user-chip"><div className="avatar">{(session.user.user_metadata?.display_name||session.user.user_metadata?.username||session.user.email||'A').slice(0,1).toUpperCase()}</div><div className="user-text"><b>{session.user.user_metadata?.display_name||session.user.user_metadata?.username||session.user.email}</b><small>{session.user.user_metadata?.username ? '@'+session.user.user_metadata.username : 'Aluno'}</small></div><button className="icon-btn" type="button" title="Sair" aria-label="Sair da conta" onClick={signOut}><LogOut size={17}/></button></div></div></aside>
 <main className="main" inert={mobile} aria-hidden={mobile}><header className="topbar"><button className="icon-btn mobile-menu" type="button" aria-label="Abrir menu" aria-expanded={mobile} onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">{page==='subjects'?<><button type="button" className="text-btn" onClick={()=>{setPage('subjects');setExpanded({});}}>Área de Estudos</button>{openStudySubject&&<><ChevronRight size={14}/><span>{openStudySubject.name}</span></>}{openStudyTopicRecord&&<><ChevronRight size={14}/><span>{openStudyTopicRecord.title}</span></>}</>:<>Trilora <ChevronRight size={14}/> <span>{page==='home'?'Visão geral':page==='plan'?'Trilha de estudo':page==='evolution'?'Desempenho':page==='mastery'?'Mapa de domínio':page==='errors'?'Revisões':page==='pomodoro'?'Pomodoro':page==='mock'?'Simulado FCC':page==='settings'?'Configurações':page==='intelligence'?'TRILORA Intelligence':'Biblioteca'}</span></>}</div>{page==='subjects'&&openStudyTopicRecord&&<TopicCycleIndicator variant="compact" stage={topicStages[openStudyTopicRecord.id]}/>}<div id="pomodoro-header-slot" className="pomodoro-header-slot"/><button className="icon-btn" type="button" onClick={()=>window.location.reload()} title="Atualizar" aria-label="Atualizar página"><RefreshCw size={17}/></button></header>
 {loading||!userDataReady?<div className="loading" role="status" aria-live="polite">Carregando seu ambiente de estudos…</div>:<div className={"content"+(page==='subjects'&&openStudyTopicRecord?" study-area-open":"")}>{error&&<div className="notice error" role="alert">{error}</div>}{pendingMockSync&&<div className="notice error" role="alert"><b>Há resultado de simulado aguardando sincronização.</b> O registro permanece salvo neste navegador. <button className="secondary" onClick={()=>syncPendingMockExams(session.user.id)}>Tentar sincronizar novamente</button></div>}
 {page==='errors'&&<ErrorsPage activeUserIdRef={activeUserIdRef} diagnosticAttempts={diagnosticAttempts} mockErrors={mockErrors} performanceAttempts={performanceAttempts} reviewAttempts={reviewAttempts} session={session} setError={setError} setPerformanceAttempts={setPerformanceAttempts} setReviewAttempts={setReviewAttempts} studySessions={studySessions} subjects={subjects} supabase={supabase} topicQuestions={topicQuestions} topics={topics} userId={userId}/>}{page==='mastery'&&<MasteryMap data={masteryMap} onOpenTopic={openStudyTopic}/>}
 {page==='evolution'&&<EvolutionPage masteryMap={masteryMap} mockHistory={mockHistory} performanceAttempts={performanceAttempts} performanceDashboard={performanceDashboard} studySessions={studySessions} userId={userId}/>}
{page==='plan'&&<PlanPage adaptiveCapacityMode={adaptiveCapacityMode} adaptiveMaxDailyMinutes={adaptiveMaxDailyMinutes} adaptivePlanConfigKey={adaptivePlanConfigKey} adaptiveSchedule={adaptiveSchedule} adaptiveStudyPlan={adaptiveStudyPlan} adaptiveTargetHours={adaptiveTargetHours} adaptiveTargetMode={adaptiveTargetMode} automaticTargetHours={automaticTargetHours} completed={completed} done={done} effectiveMaxDailyMinutes={effectiveMaxDailyMinutes} grouped={grouped} openStudyTopic={openStudyTopic} setAdaptiveCapacityMode={setAdaptiveCapacityMode} setAdaptiveMaxDailyMinutes={setAdaptiveMaxDailyMinutes} setAdaptiveTargetHours={setAdaptiveTargetHours} setAdaptiveTargetMode={setAdaptiveTargetMode} subjects={subjects} topics={topics} total={total}/>}
{page==='home'&&<HomePage completed={completed} dailyGoalMinutes={dailyGoalMinutes} dailyGoalProgress={dailyGoalProgress} dailyPlanErrorCounts={dailyPlanErrorCounts} done={done} effectiveMaxDailyMinutes={effectiveMaxDailyMinutes} grouped={grouped} masteryMap={masteryMap} openStudyTopic={openStudyTopic} setExpanded={setExpanded} setPage={setPage} setSelected={setSelected} startTopicReview={startTopicReview} studyCycle={studyCycle} subjects={subjects} todayAccuracy={todayAccuracy} todayAttempts={todayAttempts} todayCorrect={todayCorrect} todayDate={todayDate} todayReviews={todayReviews} todayStudyMinutes={todayStudyMinutes} todayStudyRows={todayStudyRows} topics={topics} total={total} performanceAttempts={performanceAttempts} studySessions={studySessions} userId={userId}/>}
 {page==='subjects'&&<SubjectsPage completed={completed} cycleState={cycleState} closeStudyTopic={closeStudyTopic} dailyGoalMinutes={dailyGoalMinutes} done={done} expanded={expanded} finishTopicQuiz={finishTopicQuiz} grouped={grouped} lessonModules={lessonModules} mark={mark} masteryMap={masteryMap} openStudyTopic={openStudyTopic} performanceAttempts={performanceAttempts} planTopicFilter={planTopicFilter} preferences={preferences} query={query} quizAnswers={quizAnswers} quizResults={quizResults} selected={selected} setPage={setPage} setPlanTopicFilter={setPlanTopicFilter} setQuery={setQuery} setQuizAnswers={setQuizAnswers} setQuizResults={setQuizResults} setExpanded={setExpanded} setSelected={setSelected} setStudyDrawerOpen={setStudyDrawerOpen} setTopicStage={setTopicStage} studyCycle={studyCycle} studyDrawerOpen={studyDrawerOpen} todayStudyMinutes={todayStudyMinutes} toggleExclusiveExpanded={toggleExclusiveExpanded} topicQuestions={topicQuestions} topicStages={topicStages} topics={topics} total={total} updatePreferences={updatePreferences}/>}
 {page==='mock'&&<MockExamPage finishMockExam={finishMockExam} finishMockExamLock={finishMockExamLock} lessonModules={lessonModules} mockAnswers={mockAnswers} mockConfidence={mockConfidence} mockCurrentIndex={mockCurrentIndex} mockErrors={mockErrors} mockFinished={mockFinished} mockFocusMode={mockFocusMode} mockHistory={mockHistory} mockQuestionTimingRef={mockQuestionTimingRef} mockQuestions={mockQuestions} mockRemainingSeconds={mockRemainingSeconds} mockReviewFlags={mockReviewFlags} mockVisibleQuestionIndexesRef={mockVisibleQuestionIndexesRef} navigateMockQuestion={navigateMockQuestion} session={session} setError={setError} setMockAnswers={setMockAnswers} setMockConfidence={setMockConfidence} setMockCurrentIndex={setMockCurrentIndex} setMockFinished={setMockFinished} setMockFocusMode={setMockFocusMode} setMockOwnerId={setMockOwnerId} setMockQuestionTimings={setMockQuestionTimings} setMockQuestions={setMockQuestions} setMockRemainingSeconds={setMockRemainingSeconds} setMockReviewFlags={setMockReviewFlags} setMockStartedAt={setMockStartedAt} subjects={subjects} topicQuestions={topicQuestions} topics={topics}/>}{page==='library'&&<LibraryPage briefings={briefings} materials={materials} openMaterial={openMaterial}/>}
 {page==='settings'&&<React.Suspense fallback={<p className="muted" role="status">Carregando configurações...</p>}><SettingsPanel settings={preferences} onChange={updatePreferences} user={session.user} onSetUsername={setUsername} usernameBusy={usernameBusy} usernameError={usernameError} usernameNotice={usernameNotice} onChangePassword={changePassword} passwordBusy={passwordBusy} passwordError={passwordError} passwordNotice={passwordNotice}/></React.Suspense>}
</div>}</main><nav className="mobile-bottom-nav" aria-label="Navegação principal" inert={mobile} aria-hidden={mobile}>
 <button type="button" className={page==='home'?'active':''} aria-current={page==='home'?'page':undefined} onClick={()=>{setPage('home');setMobile(false);}}><LayoutDashboard size={19}/><span>Início</span></button>
 <button type="button" className={page==='subjects'?'active':''} aria-current={page==='subjects'?'page':undefined} aria-label="Área de Estudos" onClick={()=>{setPage('subjects');setExpanded({});setMobile(false);}}><BookOpen size={19}/><span>Estudos</span></button>
 <button type="button" className={page==='plan'?'active':''} aria-current={page==='plan'?'page':undefined} onClick={()=>{setPage('plan');setMobile(false);}}><Clock3 size={19}/><span>Trilha</span></button>
 <button type="button" className={page==='mock'?'active':''} aria-current={page==='mock'?'page':undefined} onClick={()=>{setPage('mock');setMobile(false);}}><ClipboardList size={19}/><span>Simulado</span></button>
 <button type="button" className={page==='evolution'?'active':''} aria-current={page==='evolution'?'page':undefined} onClick={()=>{setPage('evolution');setMobile(false);}}><FileText size={19}/><span>Desempenho</span></button>
 </nav>{showIntelligenceSoon&&<div className="intelligence-soon-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setShowIntelligenceSoon(false);}}><section ref={intelligenceDialogRef} tabIndex={-1} className="intelligence-soon-card" role="dialog" aria-modal="true" aria-labelledby="intelligence-soon-title" aria-describedby="intelligence-soon-description"><button type="button" className="intelligence-soon-close" aria-label="Fechar aviso" onClick={()=>setShowIntelligenceSoon(false)}><X size={19}/></button><div className="intelligence-soon-mark"><Sparkles size={24}/><span><Lock size={12}/></span></div><p className="intelligence-soon-kicker">TRILORA <b>INTELLIGENCE</b> · EM BREVE</p><h2 id="intelligence-soon-title">Seu assistente de estudos está em preparação</h2><p id="intelligence-soon-description">Estamos preparando recursos de pesquisa, explicações e questões personalizadas para apoiar sua rotina de estudos.</p><p className="intelligence-soon-note">Este recurso ainda não está disponível. As funcionalidades atuais de estudo continuam normalmente acessíveis.</p><button type="button" className="intelligence-soon-action" onClick={()=>setShowIntelligenceSoon(false)}>Entendi</button></section></div>}</div>;
}
