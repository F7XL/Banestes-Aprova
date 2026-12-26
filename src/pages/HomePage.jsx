import React from 'react';
import { CheckCircle2, ChevronRight, Clock3 } from 'lucide-react';
import DailyStudyPlan from '../components/DailyStudyPlan.jsx';
import StudyConsistencyCard from '../components/StudyConsistencyCard.jsx';
import { EXAM_BLUEPRINT } from '../lib/mock-exam.js';

export default function HomePage({completed, dailyGoalMinutes, dailyGoalProgress, dailyPlanErrorCounts, done, effectiveMaxDailyMinutes, grouped, masteryMap, openStudyTopic, performanceAttempts = [], setExpanded, setPage, setSelected, startTopicReview, studyCycle, studySessions = [], subjects, todayAccuracy, todayAttempts, todayCorrect, todayDate, todayReviews, todayStudyMinutes, todayStudyRows, topics, total, userId}){
 return (<>
<section className="overview-hero" aria-labelledby="overview-title">
 <div className="overview-hero-main">
  <p className="eyebrow">VISÃO GERAL · {todayDate.toLocaleDateString('pt-BR',{weekday:'long'})}</p>
  <h1 id="overview-title">Seu plano de preparação.</h1>
  <p className="overview-date">{todayDate.toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'})}</p>
 </div>
 <div className="overview-goal">
  <div className="overview-goal-head"><span>Meta de foco hoje</span><strong>{todayStudyMinutes} <small>/ {dailyGoalMinutes} min</small></strong></div>
  <div className="overview-progress" role="progressbar" aria-label="Progresso da meta diária de foco" aria-valuemin={0} aria-valuemax={dailyGoalMinutes} aria-valuenow={Math.min(dailyGoalMinutes,todayStudyMinutes)}><span style={{width:dailyGoalProgress+'%'}}/></div>
  <div className="overview-goal-foot"><span>{dailyGoalProgress>=100?'Meta concluída':Math.max(0,dailyGoalMinutes-todayStudyMinutes)+' min restantes'}</span><span>{dailyGoalProgress}%</span></div>
 </div>
</section>
<section className="resource-card overview-next" aria-labelledby="overview-next-title">
 <div className="section-head"><div><p className="eyebrow">PRIORIDADE DO DIA</p><h2 id="overview-next-title">Seu próximo passo</h2></div><span className="pill">{studyCycle.dueReviews.length ? `${studyCycle.dueReviews.length} ${studyCycle.dueReviews.length === 1 ? 'revisão pendente' : 'revisões pendentes'}` : 'Ciclo contínuo'}</span></div>
 {studyCycle.dueReviews[0]?<div className="overview-priority">
  <div className="overview-priority-copy"><span className="overview-status overdue"><Clock3 size={15}/> Revisão prioritária</span><h3>{studyCycle.dueReviews[0].topicTitle}</h3><p className="muted">{studyCycle.dueReviews[0].subjectName} · {studyCycle.dueReviews[0].accuracy===null?'Sem questões registradas':studyCycle.dueReviews[0].accuracy+'% de acertos'} · intervalo de {studyCycle.dueReviews[0].intervalDays} {studyCycle.dueReviews[0].intervalDays === 1 ? 'dia' : 'dias'}.</p></div>
  <button className="primary overview-primary-action" onClick={()=>startTopicReview(studyCycle.dueReviews[0].topicId,studyCycle.dueReviews[0].subjectId)}>Iniciar avaliação de revisão <ChevronRight size={16}/></button>
 </div>:studyCycle.nextItem?<div className="overview-priority">
  <div className="overview-priority-copy"><span className="overview-status current">Próximo bloco</span><h3>{studyCycle.nextItem.topicTitle}</h3><p className="muted">{studyCycle.nextItem.subjectName} · {studyCycle.nextItem.examBlock==='specific'?'Conhecimento específico · peso 2':'Conhecimento geral · peso 1'}</p></div>
  <button className="primary overview-primary-action" onClick={()=>openStudyTopic(studyCycle.nextItem.topicId,studyCycle.nextItem.subjectId)}>Iniciar estudo <ChevronRight size={16}/></button>
 </div>:<p className="muted">Não há tópicos disponíveis para montar a fila.</p>}
 {studyCycle.upcoming.length>1&&<div className="overview-upcoming"><h3>Na sequência</h3><div className="overview-upcoming-list">{studyCycle.upcoming.filter(item=>item.topicId!==studyCycle.dueReviews[0]?.topicId&&!studyCycle.dueReviews.some(review=>review.topicId===item.topicId)).slice(0,3).map((item,index)=><button type="button" className="overview-upcoming-row" key={item.cycleIndex} onClick={()=>openStudyTopic(item.topicId,item.subjectId)}><span className="overview-upcoming-number">{index+1}</span><span className="overview-upcoming-copy"><small>{item.subjectName}</small><strong>{item.topicTitle}</strong></span><span className="overview-open-label">Abrir <ChevronRight size={16}/></span></button>)}</div></div>}
 <p className="hint">As revisões vencidas têm prioridade. Se perder um dia, retome por esta próxima atividade, sem acumular carga.</p>
</section>
<StudyConsistencyCard userId={userId} sessions={studySessions} attempts={performanceAttempts}/><DailyStudyPlan key={userId} userId={userId} topics={topics} subjects={subjects} performanceByTopic={studyCycle.performanceByTopic} masteryTopics={masteryMap.topics} dueReviews={studyCycle.dueReviews} errorCountsByTopic={dailyPlanErrorCounts} completed={done} blueprint={EXAM_BLUEPRINT} defaultMinutes={Math.min(120,effectiveMaxDailyMinutes)} featuredTopicId={studyCycle.dueReviews[0]?.topicId||null} onOpenTopic={openStudyTopic} onStartReview={startTopicReview}/>
<section className="resource-card overview-result" aria-labelledby="overview-result-title">
 <div className="section-head"><div><p className="eyebrow">ACOMPANHAMENTO</p><h2 id="overview-result-title">Resultado de hoje</h2></div>{todayStudyRows.length||todayAttempts.length||todayReviews.length?<span className="pill">Atividade registrada</span>:<span className="pill">Comece por aqui</span>}</div>
 <div className="overview-result-progress"><div className="overview-progress" role="progressbar" aria-label="Meta diária de foco" aria-valuemin={0} aria-valuemax={dailyGoalMinutes} aria-valuenow={Math.min(dailyGoalMinutes,todayStudyMinutes)}><span style={{width:dailyGoalProgress+'%'}}/></div><span>{todayStudyMinutes} de {dailyGoalMinutes} min de foco</span></div>
 {todayStudyRows.length||todayAttempts.length||todayReviews.length?<div className="overview-result-stats">
  <div><span>Tempo de foco</span><strong>{todayStudyMinutes>=60?Math.floor(todayStudyMinutes/60)+'h '+todayStudyMinutes%60+'m':todayStudyMinutes+' min'}</strong></div>
  <div><span>Questões respondidas</span><strong>{todayAttempts.length}</strong><small>{todayCorrect} acertos</small></div>
  <div><span>Aproveitamento</span><strong>{todayAccuracy===null?'—':todayAccuracy+'%'}</strong></div>
  <div><span>Revisões concluídas</span><strong>{todayReviews.length}</strong></div>
 </div>:<div className="overview-empty-state"><div className="overview-empty-mark"><CheckCircle2 size={22}/></div><div><h3>Seu dia começa com um primeiro bloco.</h3><p>Conclua uma sessão de foco ou responda às primeiras questões. Seu tempo, desempenho e revisões serão registrados aqui automaticamente.</p></div><button type="button" className="secondary overview-empty-action" onClick={()=>{const priority=studyCycle.dueReviews[0];if(priority)startTopicReview(priority.topicId,priority.subjectId);else if(studyCycle.nextItem)openStudyTopic(studyCycle.nextItem.topicId,studyCycle.nextItem.subjectId);else setPage('plan');}}>Ir para o primeiro bloco <ChevronRight size={16}/></button></div>}
 {Boolean(todayStudyRows.length||todayAttempts.length||todayReviews.length)&&<p className="hint">O resumo considera sessões de foco sincronizadas, respostas registradas e revisões avaliadas hoje. Atividades ainda não sincronizadas podem aparecer depois.</p>}
</section>
<section className="overview-disciplines" aria-labelledby="overview-disciplines-title">
 <div className="section-head"><div><p className="eyebrow">SEU CONTEÚDO</p><h2 id="overview-disciplines-title">Disciplinas do edital</h2><p className="muted">{subjects.length} disciplinas · {total} tópicos · {completed} concluídos</p></div><button className="text-btn" onClick={()=>setPage('subjects')}>Ver todas <ChevronRight size={16}/></button></div>
 <div className="overview-discipline-progress"><div className="overview-progress" role="progressbar" aria-label="Progresso geral dos tópicos do edital" aria-valuemin={0} aria-valuemax={total||1} aria-valuenow={completed}><span style={{width:(total?completed/total*100:0)+'%'}}/></div><strong>{total?Math.round(completed/total*100):0}% concluído</strong></div>
 <div className="subject-grid">{grouped.map((s,i)=><button className="subject-card" key={s.id} onClick={()=>{setSelected(s.id);setPage('subjects');setExpanded({[s.id]:true});}}><div className="subject-top"><span className="subject-index">{String(i+1).padStart(2,'0')}</span><span className="pill">{s.exam_block==='general'?'Gerais':'Específicos'}</span></div><h3>{s.name}</h3><p>{s.description||'Conteúdo programático do edital'}</p><div className="progress-line" role="progressbar" aria-label={'Tópicos concluídos em '+s.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={s.items.length?Math.round(s.items.filter(t=>done[t.id]).length/s.items.length*100):0}><i style={{width:(s.items.length?s.items.filter(t=>done[t.id]).length/s.items.length*100:0)+'%'}}/></div><small>{s.items.filter(t=>done[t.id]).length}/{s.items.length} tópicos concluídos</small></button>)}</div>
</section>
<section className="library-banner"><div><p className="eyebrow">MATERIAL DE APOIO</p><h2>Biblioteca de materiais complementares</h2><p>Simulado, glossário, plano de estudo, evolução, checklist e revisão final em uma área independente.</p></div><button className="primary" onClick={()=>setPage('mock')}>Iniciar simulado de 70 questões <ChevronRight size={16}/></button></section></>);
}
