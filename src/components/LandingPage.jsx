import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, BrainCircuit, CalendarDays, ChartNoAxesCombined, Check, ChevronRight, ClipboardCheck, GraduationCap, LockKeyhole, Menu, PlayCircle, ShieldCheck, Target, X } from 'lucide-react';
import '../landing-page.css';

const features = [
  { icon: CalendarDays, title: 'Planejamento de estudos', text: 'Organize sua rotina e saiba quais assuntos priorizar em cada etapa da preparação.' },
  { icon: BookOpen, title: 'Conteúdo por disciplina', text: 'Encontre aulas, explicações e materiais organizados para estudar com mais clareza.' },
  { icon: ClipboardCheck, title: 'Questões e simulados', text: 'Pratique, teste seus conhecimentos e transforme erros em oportunidades de revisão.' },
  { icon: ChartNoAxesCombined, title: 'Acompanhamento', text: 'Visualize seu progresso e identifique os assuntos que merecem mais atenção.' },
];

function Brand({ compact = false }) {
  return <a className={compact ? 'trilora-brand compact' : 'trilora-brand'} href="#inicio" aria-label="Trilora — início">
    <img src="/trilora-symbol.svg" alt="" />
    <span>trilora</span>
  </a>;
}

export default function LandingPage({ email, setEmail, password, setPassword, authBusy, authError, error, signIn, canSignIn }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loginOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') setLoginOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [loginOpen]);

  const openLogin = () => { setMobileOpen(false); setLoginOpen(true); };

  return <div className="landing-page" id="inicio">
    <header className="landing-header">
      <div className="landing-header-inner">
        <Brand />
        <button className="landing-mobile-toggle" aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(value => !value)}>{mobileOpen ? <X/> : <Menu/>}</button>
        <nav className={mobileOpen ? 'landing-nav open' : 'landing-nav'} aria-label="Navegação principal">
          <a href="#recursos" onClick={() => setMobileOpen(false)}>Recursos</a>
          <a href="#como-funciona" onClick={() => setMobileOpen(false)}>Como funciona</a>
          <a href="#concursos" onClick={() => setMobileOpen(false)}>Concursos</a>
          <button className="landing-login-link" onClick={openLogin}>Entrar</button>
          <button className="landing-header-cta" onClick={openLogin}>Acessar plataforma <ArrowRight size={16}/></button>
        </nav>
      </div>
    </header>

    <main>
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <div className="landing-overline"><span/> PREPARAÇÃO COM DIREÇÃO E MÉTODO</div>
            <h1>Seu próximo objetivo começa com <em>uma boa preparação.</em></h1>
            <p className="landing-lead">Um ambiente para organizar seus estudos, praticar com questões e acompanhar sua evolução em direção à sua próxima conquista.</p>
            <div className="landing-hero-actions">
              <button className="landing-primary" onClick={openLogin}>Entrar na plataforma <ArrowRight size={17}/></button>
              <a className="landing-secondary" href="#recursos"><PlayCircle size={18}/> Conhecer os recursos</a>
            </div>
            <div className="landing-trust-note"><ShieldCheck size={16}/> Sua preparação organizada em um só lugar.</div>
          </div>
          <div className="landing-visual" aria-label="Prévia ilustrativa do ambiente de estudos">
            <div className="visual-window">
              <div className="visual-window-top"><div className="visual-dots"><i/><i/><i/></div><span>ÁREA DE ESTUDOS</span><div className="visual-avatar">E</div></div>
              <div className="visual-content">
                <div className="visual-greeting"><div><small>SEU ESPAÇO DE APRENDIZAGEM</small><b>Continue avançando.</b><p>Uma etapa de cada vez.</p></div><div className="visual-target"><Target size={22}/></div></div>
                <div className="visual-metrics"><div><small>Rotina organizada</small><b>Plano de estudos</b><span><i style={{width:'68%'}}/></span></div><div><small>Prática constante</small><b>Questões e simulados</b><span><i style={{width:'82%'}}/></span></div></div>
                <div className="visual-section-title">Sua preparação</div>
                <div className="visual-study-row"><div className="visual-study-icon"><BookOpen size={17}/></div><div><b>Disciplinas</b><small>Conteúdos organizados</small></div><ChevronRight size={17}/></div>
                <div className="visual-study-row"><div className="visual-study-icon alt"><BrainCircuit size={17}/></div><div><b>Prática e revisão</b><small>Questões para consolidar o aprendizado</small></div><ChevronRight size={17}/></div>
                <div className="visual-foot"><span><Check size={14}/> Organização para estudar melhor</span><span>TRILORA</span></div>
              </div>
            </div>
            <div className="visual-float"><div><ChartNoAxesCombined size={18}/></div><span><b>Progresso acompanhado</b><small>Veja sua evolução ao longo do tempo</small></span></div>
          </div>
        </div>
        <div className="landing-hero-glow"/>
      </section>

      <section className="landing-intro-section" id="recursos">
        <div className="landing-section-heading">
          <span className="landing-kicker">MAIS FOCO. MAIS ORGANIZAÇÃO.</span>
          <h2>Não é só estudar.<br/><em>É saber como avançar.</em></h2>
          <p>Reunimos ferramentas que ajudam você a transformar o edital em uma rotina de preparação mais clara, prática e acompanhada.</p>
        </div>
        <div className="landing-feature-grid">
          {features.map(({icon:Icon,title,text}, index) => <article className="landing-feature-card" key={title}>
            <div className="landing-feature-icon"><Icon size={22}/><span>0{index+1}</span></div>
            <h3>{title}</h3><p>{text}</p>
          </article>)}
        </div>
      </section>

      <section className="landing-process-section" id="como-funciona">
        <div className="landing-process-inner">
          <div className="landing-process-copy"><span className="landing-kicker">UMA JORNADA, ETAPA POR ETAPA</span><h2>Mais clareza para decidir <em>o que fazer agora.</em></h2><p>A preparação fica mais consistente quando você consegue visualizar o caminho, executar seu plano e avaliar o que aprendeu.</p></div>
          <div className="landing-steps">
            <div className="landing-step"><span>01</span><div><b>Escolha seu objetivo</b><p>Encontre o concurso que corresponde ao próximo passo que deseja dar.</p></div></div>
            <div className="landing-step"><span>02</span><div><b>Organize sua rotina</b><p>Use o plano, os conteúdos e os materiais para estruturar seus estudos.</p></div></div>
            <div className="landing-step"><span>03</span><div><b>Pratique e acompanhe</b><p>Resolva questões, faça simulados e observe sua evolução.</p></div></div>
          </div>
        </div>
      </section>

      <section className="landing-exams-section" id="concursos">
        <div className="landing-exams-copy"><span className="landing-kicker">UM PROJETO EM EXPANSÃO</span><h2>Seu objetivo é único.<br/><em>As possibilidades, muitas.</em></h2><p>A Trilora está sendo estruturada para reunir diferentes oportunidades de preparação em um só ambiente. O primeiro percurso disponível é dedicado ao concurso do Banestes.</p></div>
        <article className="landing-exam-card"><div className="landing-exam-tag"><GraduationCap size={15}/> PRIMEIRO PERCURSO</div><div className="landing-exam-symbol">B</div><h3>Banestes 2026</h3><p>Preparação para Técnico Bancário, com conteúdos, plano de estudos, questões e simulado.</p><button onClick={openLogin}>Acessar preparação <ArrowRight size={16}/></button></article>
      </section>

      <section className="landing-cta-section">
        <div className="landing-cta-panel"><div><span className="landing-kicker">COMECE PELO PRÓXIMO PASSO</span><h2>Organize sua preparação.<br/><em>Avance com propósito.</em></h2><p>Acesse seu ambiente de estudos e continue sua jornada.</p></div><button className="landing-primary" onClick={openLogin}>Entrar na Trilora <ArrowRight size={17}/></button></div>
      </section>
    </main>

    <footer className="landing-footer"><div className="landing-footer-inner"><Brand compact/><p>Uma jornada de conhecimento, construída etapa por etapa.</p><span>© {new Date().getFullYear()} Trilora. Todos os direitos reservados.</span></div></footer>

    {loginOpen && <div className="landing-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setLoginOpen(false); }}>
      <section className="landing-login-modal" role="dialog" aria-modal="true" aria-labelledby="trilora-login-title">
        <button className="landing-modal-close" aria-label="Fechar" onClick={() => setLoginOpen(false)}><X size={19}/></button>
        <Brand compact/>
        <span className="landing-kicker">BEM-VINDO DE VOLTA</span>
        <h2 id="trilora-login-title">Entre na sua jornada.</h2>
        <p>Acesse com a conta cadastrada na plataforma.</p>
        <form onSubmit={signIn}>
          <label>E-mail<input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="username"/></label>
          <label>Senha<input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete="current-password"/></label>
          {(authError || error) && <div className="landing-login-error" role="alert">{authError || error}</div>}
          <button className="landing-primary login-submit" type="submit" disabled={authBusy || !canSignIn}>{authBusy ? 'Entrando…' : 'Entrar na plataforma'} <ArrowRight size={17}/></button>
        </form>
        <div className="landing-login-foot"><LockKeyhole size={14}/> Acesso protegido por autenticação.</div>
      </section>
    </div>}
  </div>;
}
