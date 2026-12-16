import React, { useEffect, useState } from 'react';
import { BrainCircuit, ShieldCheck, Clock3, FileSearch, Sparkles, Gauge } from 'lucide-react';
import { normalizeTriloraQuota, getTriloraQuotaPercent } from '../lib/trilora-quota.js';

function formatReset(value) {
  if (!value) return 'na próxima virada do dia UTC';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'na próxima virada do dia UTC';
  return date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export default function TriloraIntelligence({ supabase }) {
  const [quota, setQuota] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadQuota() {
      setLoading(true);
      setError('');
      const { data, error: rpcError } = await supabase.rpc('trilora_ai_quota_status');
      if (!active) return;
      if (rpcError) {
        setError('O controle de cotas ainda não está ativo no banco. A migração precisa ser aplicada antes de liberar o módulo.');
        setQuota(null);
      } else {
        setQuota(data);
      }
      setLoading(false);
    }
    if (supabase) loadQuota();
    else {
      setError('Serviço de dados indisponível.');
      setLoading(false);
    }
    return () => { active = false; };
  }, [supabase]);

  const quotaView = normalizeTriloraQuota(quota);
  const { dailyLimit: limit, used, remaining } = quotaView;
  const percent = getTriloraQuotaPercent(used, limit);

  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">MÓDULO INDEPENDENTE · TRILORA INTELLIGENCE</p>
        <h1>Inteligência para concursos</h1>
        <p>Um agente separado da área de estudos, preparado para adaptar as referências e o estilo das questões ao concurso selecionado.</p>
      </div>

      <section className="ai-quota-card">
        <div className="ai-quota-head">
          <div className="ai-module-icon"><BrainCircuit size={23} /></div>
          <div>
            <p className="eyebrow">CONTROLE INDIVIDUAL DE USO</p>
            <h2>Limite diário de geração</h2>
            <p>Cada conta terá sua própria cota, controlada no servidor.</p>
          </div>
        </div>
        {loading ? <p className="muted">Consultando sua cota…</p> : error ? <div className="notice error">{error}</div> : (
          <>
            <div className="ai-quota-values">
              <strong>{used} <span>/ {limit}</span></strong>
              <b>{remaining} solicitações restantes</b>
            </div>
            <div className="progress-line ai-progress"><i style={{ width: percent + '%' }} /></div>
            <p className="hint">A cota é renovada diariamente. Próxima renovação: {formatReset(quotaView.resetsAt)} (horário exibido no seu dispositivo).</p>
          </>
        )}
        <div className="ai-safety-note"><ShieldCheck size={17} /><span>O limite é aplicado no banco de dados, não apenas na interface. Um usuário não consegue aumentar a própria cota pelo navegador.</span></div>
      </section>

      <div className="section-head"><div><p className="eyebrow">COMO O AGENTE VAI FUNCIONAR</p><h2>Separado por concurso</h2></div></div>
      <div className="ai-feature-grid">
        <article className="resource-card"><div className="resource-icon"><FileSearch size={19} /></div><h3>Referências específicas</h3><p>O edital atual define o conteúdo. Provas anteriores e materiais enviados alimentam um perfil próprio de cada concurso.</p></article>
        <article className="resource-card"><div className="resource-icon"><Sparkles size={19} /></div><h3>Questões inéditas</h3><p>As questões serão elaboradas sem copiar provas, com assunto, dificuldade, gabarito e justificativa rastreáveis.</p></article>
        <article className="resource-card"><div className="resource-icon"><Gauge size={19} /></div><h3>Uso controlado</h3><p>A primeira política prevê até 5 solicitações por usuário por dia. O consumo só começa quando a geração estiver conectada.</p></article>
      </div>

      <section className="resource-card ai-module-status">
        <div className="section-head"><div><p className="eyebrow">ESTADO DA IMPLEMENTAÇÃO</p><h2>Base de controle preparada</h2></div><span className="pill">Geração desativada</span></div>
        <p className="muted">O painel e a estrutura de cotas são a primeira etapa. A pesquisa automática e a geração por IA permanecerão desligadas até existir um provedor gratuito validado. Assim, esta etapa não realiza chamadas pagas nem consome sua cota de geração.</p>
        <div className="ai-status-row"><Clock3 size={16} /><span>Próxima etapa: conectar a pesquisa de fontes e o mecanismo de geração com validação de gabarito.</span></div>
      </section>
    </>
  );
}
