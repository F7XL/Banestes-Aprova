import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, BrainCircuit, CalendarDays, ChartNoAxesCombined, Check, ChevronRight, ClipboardCheck, GraduationCap, LockKeyhole, Menu, PlayCircle, ShieldCheck, Target, X, Users, FileText, ListChecks, HelpCircle, Sparkles } from 'lucide-react';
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
          <a href="#para-quem" onClick={() => setMobileOpen(false)}>Para quem</a>\n          <a href="#recursos" onClick={() => setMobileOpen(false)}>Recursos</a>
          <a href="#como-funciona" onClick={() => setMobileOpen(false)}>Como funciona</a>\n          <a href="#concursos" onClick={() => setMobileOpen(false)}>Concursos</a>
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

      <section className="landing-audience-section" id="para-quem">
        <div className="landing-audience-inner">
          <div className="landing-section-heading">
            <span className="landing-kicker">PARA DIFERENTES OBJETIVOS</span>
            <h2>Uma plataforma para quem decidiu <em>se preparar de verdade.</em></h2>
            <p>Seja qual for o próximo passo, a preparação começa com direção, constância e bons materiais.</p>
          </div>
          <div className="landing-audience-grid">
            <article><div><GraduationCap size={21}/></div><h3>Concursos bancários</h3><p>Organize os estudos para oportunidades em bancos e instituições financeiras.</p></article>
            <article><div><ShieldCheck size={21}/></div><h3>Carreiras policiais</h3><p>Estruture sua preparação para editais das áreas de segurança pública.</p></article>
            <article><div><FileText size={21}/></div><h3>Área administrativa</h3><p>Prepare-se para cargos administrativos em diferentes órgãos e instituições.</p></article>
            <article><div><ChartNoAxesCombined size={21}/></div><h3>Outras oportunidades</h3><p>Acompanhe novos percursos de estudo conforme a plataforma se expande.</p></article>
          </div>
        </div>
      </section>

      <section className="landing-method-section" id="metodo">
        <div className="landing-method-inner">
          <div className="landing-method-copy"><span className="landing-kicker">PREPARAÇÃO ORIENTADA PELO EDITAL</span><h2>Saiba o que estudar.<br/><em>E como avançar.</em></h2><p>O edital define o conteúdo da prova. A Trilora organiza a experiência de estudo para ajudar você a transformar essa lista em uma jornada mais clara.</p>
            <div className="landing-method-points">
              <div><FileText size={18}/><span><b>Conteúdo organizado</b><small>Disciplinas e assuntos apresentados em uma estrutura de estudo.</small></span></div>
              <div><ListChecks size={18}/><span><b>Prática direcionada</b><small>Questões e simulados para revisar e testar o conhecimento.</small></span></div>
              <div><Sparkles size={18}/><span><b>Mais clareza na rotina</b><small>Planejamento para distribuir o estudo e acompanhar o que já foi trabalhado.</small></span></div>
            </div>
          </div>
          <div className="landing-edital-card">
            <div className="landing-edital-top"><span>EXEMPLO DE ORGANIZAÇÃO</span><span>TRILORA</span></div>
            <div className="landing-edital-title"><small>SEU EDITAL EM ETAPAS</small><b>Da lista de conteúdos à prática</b><p>Uma visão ilustrativa de como organizar a preparação.</p></div>
            <div className="landing-edital-row"><span>01</span><div><b>Conhecer o conteúdo</b><small>Identifique disciplinas e assuntos.</small></div><Check size={17}/></div>
            <div className="landing-edital-row"><span>02</span><div><b>Estudar por etapas</b><small>Avance pelos materiais de cada disciplina.</small></div><Check size={17}/></div>
            <div className="landing-edital-row"><span>03</span><div><b>Resolver questões</b><small>Pratique e retome os pontos difíceis.</small></div><Check size={17}/></div>
            <div className="landing-edital-note">Exemplo ilustrativo de metodologia — os recursos variam conforme o concurso disponível.</div>
          </div>
        </div>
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

      <section className="landing-faq-section" id="perguntas">
        <div className="landing-faq-inner">
          <div className="landing-faq-heading"><span className="landing-kicker">DÚVIDAS FREQUENTES</span><h2>Antes de começar, <em>saiba mais.</em></h2><p>Informações claras para você conhecer a proposta da plataforma.</p></div>
          <div className="landing-faq-list">
            <details><summary>O que é a Trilora?<HelpCircle size={17}/></summary><p>É uma plataforma digital de preparação para concursos, criada para reunir conteúdos, planejamento, questões e simulados em um ambiente organizado.</p></details>
            <details><summary>Preciso ter um concurso definido?<HelpCircle size={17}/></summary><p>Não necessariamente. Você pode conhecer a proposta da plataforma e acompanhar os percursos de preparação disponíveis.</p></details>
            <details><summary>Qual concurso está disponível atualmente?<HelpCircle size={17}/></summary><p>O primeiro percurso apresentado é o de Técnico Bancário do Banestes 2026. Novos concursos poderão ser adicionados gradualmente.</p></details>
            <details><summary>Como acesso a área de estudos?<HelpCircle size={17}/></summary><p>Selecione “Entrar na plataforma” e utilize as credenciais da conta já cadastrada.</p></details>
          </div>
        </div>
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
