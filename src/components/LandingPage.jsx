import React, { useEffect, useState } from 'react';
import {
  ArrowRight, BookOpen, BrainCircuit, CalendarDays, ChartNoAxesCombined,
  Check, ChevronRight, ClipboardCheck, FileText, GraduationCap,
  HelpCircle, LockKeyhole, ListChecks, Menu, PlayCircle, ShieldCheck,
  Target, X,
} from 'lucide-react';
import '../landing-page.css';

const features = [
  { icon: CalendarDays, title: 'Plano de estudos', text: 'Distribua o tempo disponível e organize os assuntos que precisa estudar.' },
  { icon: BookOpen, title: 'Conteúdo por disciplina', text: 'Consulte aulas e materiais agrupados por matéria e assunto.' },
  { icon: ClipboardCheck, title: 'Questões e simulados', text: 'Teste o que aprendeu e identifique os temas que merecem revisão.' },
  { icon: ChartNoAxesCombined, title: 'Acompanhamento', text: 'Visualize seu andamento e tenha uma referência para ajustar a rotina.' },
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
          <a href="#primeiro-percurso" onClick={() => setMobileOpen(false)}>Banestes 2026</a>
          <a href="#como-funciona" onClick={() => setMobileOpen(false)}>Como funciona</a>
          <a href="#recursos" onClick={() => setMobileOpen(false)}>Recursos</a>
          <a href="#para-quem" onClick={() => setMobileOpen(false)}>Para quem</a>
          <button className="landing-login-link" onClick={openLogin}>Já tenho conta</button>
          <button className="landing-header-cta" onClick={openLogin}>Entrar <ArrowRight size={16}/></button>
        </nav>
      </div>
    </header>

    <main>
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <div className="landing-overline"><span/> PREPARAÇÃO ORGANIZADA A PARTIR DO EDITAL</div>
            <h1>Do edital ao seu plano de estudos. <em>Avance com direção.</em></h1>
            <p className="landing-lead">Organize as disciplinas, estude por etapas e pratique com questões e simulados. A TRILORA reúne ferramentas para transformar sua preparação em uma rotina mais clara.</p>
            <div className="landing-hero-actions">
              <a className="landing-primary" href="#primeiro-percurso">Conhecer o Banestes 2026 <ArrowRight size={17}/></a>
              <button className="landing-secondary landing-secondary-button" onClick={openLogin}>Já tenho uma conta <LockKeyhole size={16}/></button>
            </div>
            <div className="landing-trust-note"><ShieldCheck size={16}/> Primeiro percurso: Técnico Bancário do Banestes 2026.</div>
          </div>
          <div className="landing-visual" aria-label="Exemplo conceitual de organização da área de estudos">
            <div className="visual-window">
              <div className="visual-window-top"><div className="visual-dots"><i/><i/><i/></div><span>EXEMPLO DE ÁREA DE ESTUDOS</span><div className="visual-avatar">T</div></div>
              <div className="visual-content">
                <div className="visual-greeting"><div><small>ORGANIZE SUA PREPARAÇÃO</small><b>Um passo de cada vez.</b><p>Planeje, estude e pratique.</p></div><div className="visual-target"><Target size={22}/></div></div>
                <div className="visual-metrics"><div><small>Planejamento</small><b>Plano de estudos</b><span><i style={{width:'68%'}}/></span></div><div><small>Prática</small><b>Questões e simulados</b><span><i style={{width:'82%'}}/></span></div></div>
                <div className="visual-section-title">Etapas da preparação</div>
                <div className="visual-study-row"><div className="visual-study-icon"><BookOpen size={17}/></div><div><b>Estudo por disciplina</b><small>Conteúdos organizados</small></div><ChevronRight size={17}/></div>
                <div className="visual-study-row"><div className="visual-study-icon alt"><BrainCircuit size={17}/></div><div><b>Prática e revisão</b><small>Questões para consolidar o aprendizado</small></div><ChevronRight size={17}/></div>
                <div className="visual-foot"><span><Check size={14}/> Organização para estudar melhor</span><span>TRILORA</span></div>
              </div>
            </div>
            <div className="visual-float"><div><ChartNoAxesCombined size={18}/></div><span><b>Acompanhe seu andamento</b><small>Use seu progresso para orientar revisões</small></span></div>
            <p className="landing-visual-caption">Representação conceitual da proposta — não é uma captura da plataforma.</p>
          </div>
        </div>
        <div className="landing-hero-glow"/>
      </section>

      <section className="landing-exams-section landing-first-course" id="primeiro-percurso">
        <div className="landing-exams-copy">
          <span className="landing-kicker">PRIMEIRO PERCURSO DISPONÍVEL</span>
          <h2>Comece sua preparação para o <em>Banestes 2026.</em></h2>
          <p>O primeiro percurso da TRILORA é dedicado ao cargo de Técnico Bancário. A proposta é reunir planejamento, conteúdos por disciplina, questões e simulado em um só ambiente.</p>
          <div className="landing-course-facts">
            <span><Check size={16}/> Conteúdo organizado por disciplina</span>
            <span><Check size={16}/> Plano intensivo de estudos</span>
            <span><Check size={16}/> Questões e simulados</span>
          </div>
        </div>
        <article className="landing-exam-card">
          <div className="landing-exam-tag"><GraduationCap size={15}/> PRIMEIRO PERCURSO</div>
          <div className="landing-exam-symbol">B</div>
          <h3>Técnico Bancário</h3>
          <p>Banestes 2026</p>
          <a href="#recursos" className="landing-course-link">Ver como a preparação está organizada <ArrowRight size={16}/></a>
          <small className="landing-access-note">O acesso à área de estudos é feito com uma conta já cadastrada.</small>
        </article>
      </section>

      <section className="landing-method-section" id="como-funciona">
        <div className="landing-method-inner">
          <div className="landing-method-copy">
            <span className="landing-kicker">COMO FUNCIONA</span>
            <h2>Do conteúdo do edital <em>à prática.</em></h2>
            <p>O edital indica o que pode ser cobrado. A TRILORA ajuda a organizar esse conteúdo em etapas de estudo e revisão.</p>
            <div className="landing-method-points">
              <div><span className="landing-step-number">01</span><span><b>Entenda o conteúdo</b><small>Visualize as disciplinas e os assuntos que compõem a preparação.</small></span></div>
              <div><span className="landing-step-number">02</span><span><b>Organize sua rotina</b><small>Distribua os estudos conforme seu planejamento e tempo disponível.</small></span></div>
              <div><span className="landing-step-number">03</span><span><b>Pratique e revise</b><small>Resolva questões, faça simulados e retome os pontos difíceis.</small></span></div>
            </div>
          </div>
          <div className="landing-edital-card">
            <div className="landing-edital-top"><span>FLUXO DE PREPARAÇÃO</span><span>TRILORA</span></div>
            <div className="landing-edital-title"><small>UMA ETAPA DE CADA VEZ</small><b>Transforme o edital em ação</b><p>Uma visão resumida do método de organização.</p></div>
            <div className="landing-edital-row"><span>01</span><div><b>Disciplinas e assuntos</b><small>Saiba quais conteúdos fazem parte do percurso.</small></div><Check size={17}/></div>
            <div className="landing-edital-row"><span>02</span><div><b>Estudo planejado</b><small>Avance pelos materiais de cada disciplina.</small></div><Check size={17}/></div>
            <div className="landing-edital-row"><span>03</span><div><b>Questões e revisão</b><small>Teste o conhecimento e identifique lacunas.</small></div><Check size={17}/></div>
            <div className="landing-edital-note">A organização e os recursos apresentados dependem do percurso disponível.</div>
          </div>
        </div>
      </section>

      <section className="landing-intro-section" id="recursos">
        <div className="landing-section-heading">
          <span className="landing-kicker">RECURSOS DA PLATAFORMA</span>
          <h2>Ferramentas para <em>cada etapa do estudo.</em></h2>
          <p>Conheça os recursos reunidos no ambiente de preparação para apoiar sua rotina.</p>
        </div>
        <div className="landing-feature-grid">
          {features.map(({icon:Icon,title,text}, index) => <article className="landing-feature-card" key={title}>
            <div className="landing-feature-icon"><Icon size={22}/><span>0{index+1}</span></div>
            <h3>{title}</h3><p>{text}</p>
          </article>)}
        </div>
      </section>

      <section className="landing-audience-section" id="para-quem">
        <div className="landing-audience-inner">
          <div className="landing-section-heading">
            <span className="landing-kicker">PLANOS FUTUROS DA PLATAFORMA</span>
            <h2>Novos concursos poderão chegar <em>mais adiante.</em></h2>
            <p>Estas são áreas que poderão fazer parte da TRILORA no futuro. Ainda não há percursos disponíveis para elas; atualmente, a preparação apresentada é a do Banestes 2026.</p>
          </div>
          <div className="landing-audience-grid">
            <article><div><GraduationCap size={21}/></div><h3>Concursos bancários</h3><p>Área considerada para possíveis percursos futuros. Ainda não disponível.</p></article>
            <article><div><ShieldCheck size={21}/></div><h3>Carreiras policiais</h3><p>Possibilidade de inclusão futura. Nenhum percurso desta área está disponível no momento.</p></article>
            <article><div><FileText size={21}/></div><h3>Área administrativa</h3><p>Possibilidade de inclusão futura. Nenhum percurso desta área está disponível no momento.</p></article>
            <article><div><ChartNoAxesCombined size={21}/></div><h3>Outras oportunidades</h3><p>Outras áreas poderão ser avaliadas futuramente, sem previsão de lançamento.</p></article>
          </div>
          <p className="landing-availability-note">Importante: as áreas acima são apenas possibilidades futuras. Não estão abertas para estudo e não há data anunciada para disponibilização.</p>
        </div>
      </section>

      <section className="landing-faq-section" id="perguntas">
        <div className="landing-faq-inner">
          <div className="landing-faq-heading"><span className="landing-kicker">DÚVIDAS FREQUENTES</span><h2>Informação clara antes <em>de começar.</em></h2><p>Saiba o que está disponível e como funciona o acesso.</p></div>
          <div className="landing-faq-list">
            <details><summary>O que é a TRILORA?<HelpCircle size={17}/></summary><p>É uma plataforma digital de preparação para concursos, que reúne recursos de planejamento, conteúdo, questões e simulados em percursos de estudo.</p></details>
            <details><summary>Qual percurso está disponível atualmente?<HelpCircle size={17}/></summary><p>O primeiro percurso apresentado é o de Técnico Bancário do Banestes 2026. Outros percursos poderão ser adicionados futuramente.</p></details>
            <details><summary>Os concursos bancários, policiais e administrativos já estão disponíveis?<HelpCircle size={17}/></summary><p>Não. Essas áreas representam possibilidades de expansão. O percurso apresentado atualmente nesta página é o Banestes 2026.</p></details>
            <details><summary>Como acesso a área de estudos?<HelpCircle size={17}/></summary><p>O acesso é feito pelo botão “Entrar”, utilizando as credenciais de uma conta já cadastrada. No momento, esta página não oferece cadastro público.</p></details>
            <details><summary>A TRILORA garante aprovação?<HelpCircle size={17}/></summary><p>Não. A plataforma oferece ferramentas de apoio à preparação. O resultado depende de diversos fatores, incluindo estudo, desempenho individual e condições do concurso.</p></details>
          </div>
        </div>
      </section>

      <section className="landing-cta-section">
        <div className="landing-cta-panel">
          <div><span className="landing-kicker">CONTINUE SUA JORNADA</span><h2>Organize seus estudos. <em>Avance etapa por etapa.</em></h2><p>Já possui acesso? Entre para continuar sua preparação.</p></div>
          <button className="landing-primary" onClick={openLogin}>Entrar na TRILORA <ArrowRight size={17}/></button>
        </div>
      </section>
    </main>

    <footer className="landing-footer">
      <div className="landing-footer-inner">
        <Brand compact/>
        <p>Uma jornada de conhecimento, construída etapa por etapa.</p>
        <div className="landing-footer-meta"><span>Primeiro percurso: Banestes 2026.</span><span>© {new Date().getFullYear()} TRILORA.</span></div>
      </div>
    </footer>

    {loginOpen && <div className="landing-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setLoginOpen(false); }}>
      <section className="landing-login-modal" role="dialog" aria-modal="true" aria-labelledby="trilora-login-title">
        <button className="landing-modal-close" aria-label="Fechar" onClick={() => setLoginOpen(false)}><X size={19}/></button>
        <Brand compact/>
        <span className="landing-kicker">ACESSO À PLATAFORMA</span>
        <h2 id="trilora-login-title">Entre na sua conta.</h2>
        <p>Utilize as credenciais da conta já cadastrada na TRILORA.</p>
        <form onSubmit={signIn}>
          <label>E-mail<input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="username"/></label>
          <label>Senha<input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete="current-password"/></label>
          {(authError || error) && <div className="landing-login-error" role="alert">{authError || error}</div>}
          <button className="landing-primary login-submit" type="submit" disabled={authBusy || !canSignIn}>{authBusy ? 'Entrando…' : 'Entrar na plataforma'} <ArrowRight size={17}/></button>
        </form>
        <div className="landing-login-foot"><LockKeyhole size={14}/> Acesso com conta cadastrada. Cadastro público indisponível.</div>
      </section>
    </div>}
  </div>;
}
