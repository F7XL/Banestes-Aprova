import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, BookOpen, BrainCircuit, CalendarDays, ChartNoAxesCombined,
  Check, ChevronRight, ClipboardCheck, FileText, GraduationCap,
  HelpCircle, LockKeyhole, ListChecks, Menu, PlayCircle, ShieldCheck,
  Target, X,
} from 'lucide-react';
import '../landing-page.css';
import TriloraSymbol from './TriloraSymbol.jsx';

const features = [
  { icon: CalendarDays, title: 'Plano de estudos', text: 'Distribua o tempo disponível e organize os assuntos que precisa estudar.' },
  { icon: BookOpen, title: 'Conteúdo por disciplina', text: 'Consulte aulas e materiais agrupados por matéria e assunto.' },
  { icon: ClipboardCheck, title: 'Questões e simulados', text: 'Teste o que aprendeu e identifique os temas que merecem revisão.' },
  { icon: ChartNoAxesCombined, title: 'Acompanhamento', text: 'Visualize seu andamento e tenha uma referência para ajustar a rotina.' },
];

function Brand({ compact = false }) {
  return <a className={compact ? 'trilora-brand compact' : 'trilora-brand'} href="#inicio" aria-label="Trilora — início">
    <TriloraSymbol />
    <span>TRILORA</span>
  </a>;
}

export default function LandingPage({ email, setEmail, password, setPassword, authBusy, authError, authNotice, error, signIn, signUp, canSignIn }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [signupName, setSignupName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const loginDialogRef = useRef(null);

  useEffect(() => {
    if (!loginOpen) return undefined;
    const dialog = loginDialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const getFocusable = () => Array.from(dialog?.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) || []);
    document.body.style.overflow = 'hidden';
    (dialog?.querySelector('input:not([disabled])') || getFocusable()[0] || dialog)?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setLoginOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusable();
      if (!items.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, [loginOpen]);

  const openLogin = () => { setMobileOpen(false); setAuthMode('login'); setLoginOpen(true); };
  const openSignup = () => { setMobileOpen(false); setAuthMode('signup'); setLoginOpen(true); };

  return <div className="landing-page" id="inicio">
    <header className="landing-header">
      <div className="landing-header-inner">
        <Brand />
        <button type="button" className="landing-mobile-toggle" aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileOpen} aria-controls="landing-primary-navigation" onClick={() => setMobileOpen(value => !value)}>{mobileOpen ? <X/> : <Menu/>}</button>
        <nav id="landing-primary-navigation" className={mobileOpen ? 'landing-nav open' : 'landing-nav'} aria-label="Navegação principal">
          <a href="#primeiro-percurso" onClick={() => setMobileOpen(false)}>Banestes 2026</a>
          <a href="#como-funciona" onClick={() => setMobileOpen(false)}>Como funciona</a>
          <a href="#recursos" onClick={() => setMobileOpen(false)}>Recursos</a>
          <a href="#para-quem" onClick={() => setMobileOpen(false)}>Para quem</a>
          <button className="landing-header-cta" onClick={openLogin}>Entrar <ArrowRight size={16}/></button>
        </nav>
      </div>
    </header>

    <main>
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <div className="landing-overline"><span/> UMA JORNADA DE ESTUDO, ETAPA POR ETAPA</div>
            <h1>Do edital ao seu plano de estudos. <em>Avance com direção.</em></h1>
            <p className="landing-lead">Transforme o conteúdo do edital em uma sequência de estudo, prática e revisão. A TRILORA reúne plano de estudos, disciplinas, questões e simulados para dar clareza ao próximo passo da sua preparação.</p>
            <div className="landing-hero-actions">
              <a className="landing-primary" href="#primeiro-percurso">Conhecer o Banestes 2026 <ArrowRight size={17}/></a>
              <button className="landing-secondary landing-secondary-button" onClick={openLogin}>Já tenho uma conta <LockKeyhole size={16}/></button>
            </div>
            <div className="landing-trust-note"><ShieldCheck size={16}/> Primeiro percurso: Técnico Bancário do Banestes 2026.</div>
          </div>
          <div className="landing-visual" aria-label="Prévia ilustrativa da estrutura da área de estudos TRILORA">
            <div className="visual-window trilora-product-preview">
              <div className="visual-window-top"><div className="visual-dots"><i/><i/><i/></div><span>ÁREA DE ESTUDOS · BANESTES 2026</span><div className="visual-avatar">T</div></div>
              <div className="preview-app-shell">
                <aside className="preview-sidebar">
                  <div className="preview-brand"><TriloraSymbol /> <b>TRILORA</b></div>
                  <small>SEU PERCURSO</small>
                  <span className="active"><CalendarDays size={14}/> Plano de estudos</span>
                  <span><BookOpen size={14}/> Disciplinas</span>
                  <span><ClipboardCheck size={14}/> Questões</span>
                  <span><ChartNoAxesCombined size={14}/> Desempenho</span>
                  <div className="preview-sidebar-course"><b>Banestes 2026</b><small>Técnico Bancário</small></div>
                </aside>
                <div className="preview-main">
                  <div className="preview-main-head"><div><small>SEU AMBIENTE DE PREPARAÇÃO</small><b>Plano de estudos</b></div><span>PRIMEIRO PERCURSO</span></div>
                  <div className="preview-welcome"><div><small>ORGANIZE SUA ROTINA</small><b>Estude por etapas.</b><p>Consulte disciplinas, avance nos assuntos e pratique.</p></div><div className="preview-target"><Target size={21}/></div></div>
                  <div className="preview-route-title"><b>Disciplinas do percurso</b><small>CONTEÚDO ORGANIZADO</small></div>
                  <div className="preview-subject"><span className="preview-subject-icon"><BookOpen size={15}/></span><span><b>Conhecimentos Bancários</b><small>Conteúdos e assuntos do edital</small></span><ChevronRight size={15}/></div>
                  <div className="preview-subject"><span className="preview-subject-icon amber"><FileText size={15}/></span><span><b>Língua Portuguesa</b><small>Estudo e revisão por assunto</small></span><ChevronRight size={15}/></div>
                  <div className="preview-subject"><span className="preview-subject-icon"><BrainCircuit size={15}/></span><span><b>Raciocínio Lógico</b><small>Prática com questões</small></span><ChevronRight size={15}/></div>
                  <div className="preview-next-step"><span>PRÓXIMA ETAPA</span><b>Estudar · praticar · revisar</b><i><span/></i></div>
                </div>
              </div>
            </div>
            <p className="landing-visual-caption">Prévia ilustrativa da estrutura e dos recursos existentes na área de estudos; não é uma captura de tela.</p>
          </div>
        </div>
        <div className="landing-hero-glow"/>
      </section>

      <section className="landing-exams-section landing-first-course" id="primeiro-percurso">
        <div className="landing-exams-copy">
          <span className="landing-kicker">PRIMEIRO PERCURSO DISPONÍVEL</span>
          <h2>Comece sua preparação para o <em>Banestes 2026.</em></h2>
          <p>A jornada começa pelo cargo de Técnico Bancário. Neste percurso, planejamento, conteúdos por disciplina, questões e simulado se conectam em uma sequência de preparação.</p>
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
            <div className="landing-method-points landing-journey-track">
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
            <details><summary>Como crio uma conta e acesso a área de estudos?<HelpCircle size={17}/></summary><p>Você pode criar uma conta com nome completo, nome de usuário, e-mail e senha. Depois, poderá entrar usando seu nome de usuário ou e-mail.</p></details>
            <details><summary>A TRILORA garante aprovação?<HelpCircle size={17}/></summary><p>Não. A plataforma oferece ferramentas de apoio à preparação. O resultado depende de diversos fatores, incluindo estudo, desempenho individual e condições do concurso.</p></details>
          </div>
        </div>
      </section>

      <section className="landing-cta-section landing-back-top-section">
        <a className="landing-back-top" href="#inicio" aria-label="Voltar ao topo da página" onClick={(event) => {
          event.preventDefault();
          const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        }}>
          Voltar ao topo <span aria-hidden="true">↑</span>
        </a>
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
      <section ref={loginDialogRef} tabIndex={-1} className="landing-login-modal" role="dialog" aria-modal="true" aria-labelledby="trilora-login-title">
        <button className="landing-modal-close" type="button" aria-label="Fechar" onClick={() => setLoginOpen(false)}><X size={19}/></button>
        <Brand compact/>
        <span className="landing-kicker">{authMode === 'login' ? 'ACESSO À PLATAFORMA' : 'NOVO CADASTRO'}</span>
        <h2 id="trilora-login-title">{authMode === 'login' ? 'Entre na sua conta.' : 'Crie sua conta TRILORA.'}</h2>
        <p>{authMode === 'login' ? 'Entre com seu nome de usuário ou endereço de e-mail.' : 'Escolha um nome de usuário exclusivo para acessar a plataforma sem precisar digitar seu e-mail.'}</p>
        {authMode === 'login' ? <form onSubmit={signIn}>
          <label>Nome de usuário ou e-mail<input type="text" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="username" placeholder="Seu usuário ou Gmail"/></label>
          <label>Senha<input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete="current-password"/></label>
          {(authError || error) && <div className="landing-login-error" role="alert">{authError || error}</div>}
          <button className="landing-primary login-submit" type="submit" disabled={authBusy || !canSignIn}>{authBusy ? 'Entrando…' : 'Entrar na plataforma'} <ArrowRight size={17}/></button>
        </form> : <form onSubmit={event => signUp(event, {displayName:signupName,username:signupUsername,signupEmail,signupPassword,signupConfirmPassword})}>
          <label>Nome completo<input type="text" value={signupName} onChange={event => setSignupName(event.target.value)} required minLength={2} autoComplete="name" placeholder="Como podemos chamar você?"/></label>
          <label>Nome de usuário<input type="text" value={signupUsername} onChange={event => setSignupUsername(event.target.value)} required minLength={3} maxLength={20} pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,19}" autoComplete="username" placeholder="Ex.: joaosilva26"/><small>3 a 20 caracteres. Letras sem acento, números, ponto, hífen ou sublinhado.</small></label>
          <label>E-mail<input type="email" value={signupEmail} onChange={event => setSignupEmail(event.target.value)} required autoComplete="email" placeholder="voce@gmail.com"/></label>
          <label>Senha<input type="password" value={signupPassword} onChange={event => setSignupPassword(event.target.value)} required minLength={8} autoComplete="new-password" placeholder="Mínimo de 8 caracteres"/></label>
          <label>Confirmar senha<input type="password" value={signupConfirmPassword} onChange={event => setSignupConfirmPassword(event.target.value)} required minLength={8} autoComplete="new-password" placeholder="Digite a senha novamente"/></label>
          {(authError || error) && <div className="landing-login-error" role="alert">{authError || error}</div>}
          {authNotice && <div className="landing-login-success" role="status">{authNotice}</div>}
          <button className="landing-primary login-submit" type="submit" disabled={authBusy || !canSignIn}>{authBusy ? 'Criando conta…' : 'Criar minha conta'} <ArrowRight size={17}/></button>
        </form>}
        <div className="landing-auth-alternate">
          {authMode === 'login' ? <>Não tem uma conta? <button type="button" onClick={() => setAuthMode('signup')}>Criar conta</button></> : <>Já tem uma conta? <button type="button" onClick={() => setAuthMode('login')}>Entrar</button></>}
        </div>
        <div className="landing-login-foot"><LockKeyhole size={14}/> Seus dados de acesso são protegidos. O nome de usuário deve ser exclusivo.</div>
      </section>
    </div>}
  </div>;
}
