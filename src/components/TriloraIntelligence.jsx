import React, { useEffect, useState } from 'react';
import { BrainCircuit, ShieldCheck, Clock3, FileSearch, Sparkles, Gauge, Search, ExternalLink, AlertCircle } from 'lucide-react';
import { normalizeTriloraQuota, getTriloraQuotaPercent } from '../lib/trilora-quota.js';
import { buildResearchQuery, normalizeResearchResponse } from '../lib/trilora-research.js';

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
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('edital');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchInfo, setSearchInfo] = useState('');
  const [results, setResults] = useState([]);
  const [retryKey, setRetryKey] = useState('');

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

  async function performSearch(idempotencyKey) {
    const safeQuery = buildResearchQuery(query, kind);
    if (!safeQuery || searching) return;
    setSearching(true);
    setSearchError('');
    setSearchInfo('');
    setResults([]);
    let data;
    let invokeError;
    try {
      const result = await supabase.functions.invoke('trilora-research', {
        body: { query: safeQuery, kind, idempotencyKey },
      });
      data = result.data;
      invokeError = result.error;
    } catch (error) {
      invokeError = error;
    }
    setSearching(false);
    if (invokeError) {
      setRetryKey('');
      setSearchError('Não foi possível consultar as fontes agora. Tente novamente mais tarde.');
      return;
    }
    if (data?.error === 'daily_limit_reached') {
      setRetryKey('');
      setQuota(data.quota || quota);
      setSearchError('Você atingiu o limite diário de 5 solicitações. A cota será renovada na próxima virada do dia UTC.');
      return;
    }
    if (data?.error) {
      setRetryKey('');
      setSearchError(data.error === 'quota_unavailable'
        ? 'O controle de uso ainda não está configurado no banco.'
        : 'A pesquisa não pôde ser concluída. Tente novamente mais tarde.');
      return;
    }
    if (data?.run?.status === 'failed_recoverable' && data?.quota?.is_retry === false) {
      setRetryKey(idempotencyKey);
      setSearchInfo('A pesquisa não encontrou fontes válidas. Você pode tentar novamente uma vez, dentro de 15 minutos, sem consumir outra solicitação.');
    } else {
      setRetryKey('');
    }
    const normalized = normalizeResearchResponse(data);
    setResults(normalized.results);
    if (normalized.quota?.used !== undefined) setQuota(normalized.quota);
    if (data?.run?.status !== 'failed_recoverable') {
      setSearchInfo(normalized.providers.message || '');
    }
  }

  async function runSearch(event) {
    event.preventDefault();
    await performSearch(crypto.randomUUID());
  }

  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">MÓDULO INDEPENDENTE · TRILORA INTELLIGENCE</p>
        <h1>Inteligência para concursos</h1>
        <p>Pesquise editais, concursos e provas anteriores. Cada resultado mantém a origem para conferência antes de virar material de estudo.</p>
      </div>

      <section className="ai-quota-card">
        <div className="ai-quota-head">
          <div className="ai-module-icon"><BrainCircuit size={23} /></div>
          <div>
            <p className="eyebrow">CONTROLE INDIVIDUAL DE USO</p>
            <h2>Limite diário de solicitações</h2>
            <p>Cada conta tem sua própria cota, controlada no servidor.</p>
          </div>
        </div>
        {loading ? <p className="muted">Consultando sua cota…</p> : error ? <div className="notice error">{error}</div> : (
          <>
            <div className="ai-quota-values">
              <strong>{used} <span>/ {limit}</span></strong>
              <b>{remaining} solicitações restantes</b>
            </div>
            <div className="progress-line ai-progress"><i style={{ width: percent + '%' }} /></div>
            <p className="hint">A cota é renovada diariamente. Próxima renovação: {formatReset(quotaView.resetsAt)} (UTC).</p>
          </>
        )}
        <div className="ai-safety-note"><ShieldCheck size={17} /><span>A cota é verificada no servidor antes de cada pesquisa. Ela não pode ser alterada pelo navegador.</span></div>
      </section>

      <section className="resource-card ai-research-panel">
        <div className="section-head"><div><p className="eyebrow">PESQUISA DE FONTES</p><h2>Localizar editais e provas</h2></div><span className="pill">5 consultas/dia</span></div>
        <form className="ai-research-form" onSubmit={runSearch}>
          <label>O que deseja localizar?
            <input value={query} onChange={(event) => setQuery(event.target.value)} maxLength={180} placeholder="Ex.: BANESTES Técnico Bancário FCC 2026" />
          </label>
          <label>Tipo de material
            <select value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="edital">Editais e concursos</option>
              <option value="exam">Provas anteriores e gabaritos</option>
            </select>
          </label>
          <button className="primary" type="submit" disabled={searching || loading || !query.trim() || remaining <= 0}>
            <Search size={16}/>{searching ? 'Pesquisando…' : 'Pesquisar fontes'}
          </button>
        </form>
        {searchError && <div className="notice error ai-search-notice"><AlertCircle size={16}/>{searchError}</div>}
        {retryKey && <div className="ai-search-notice"><button className="secondary" type="button" disabled={searching} onClick={() => performSearch(retryKey)}>Tentar novamente sem consumir outra solicitação</button></div>}
        {searchInfo && <p className="hint ai-search-notice">{searchInfo}</p>}
        {results.length > 0 && <div className="ai-search-results">
          <div className="section-head"><div><p className="eyebrow">RESULTADOS</p><h3>{results.length} fontes encontradas</h3></div></div>
          {results.map((item, index) => <article className="ai-search-result" key={item.url}>
            <div className="ai-search-result-meta"><span className="pill">{item.official ? 'Domínio governamental' : item.source}</span>{item.publishedDate && <small>{item.publishedDate}</small>}</div>
            <h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} <ExternalLink size={14}/></a></h3>
            <p>{item.content || 'Abra a fonte para consultar os detalhes.'}</p>
            <small>Origem: {item.source}</small>
          </article>)}
        </div>}
        {!searching && !results.length && <p className="muted ai-empty-results">Os resultados aparecerão aqui com links para as fontes. A TRILORA não trata páginas de terceiros como documentos oficiais sem conferir o domínio de origem.</p>}
      </section>

      <div className="section-head"><div><p className="eyebrow">COMO O AGENTE VAI FUNCIONAR</p><h2>Separado por concurso</h2></div></div>
      <div className="ai-feature-grid">
        <article className="resource-card"><div className="resource-icon"><FileSearch size={19} /></div><h3>Referências específicas</h3><p>O edital atual define o conteúdo. Provas anteriores e materiais enviados alimentam um perfil próprio de cada concurso.</p></article>
        <article className="resource-card"><div className="resource-icon"><Sparkles size={19} /></div><h3>Questões inéditas</h3><p>As questões serão elaboradas sem copiar provas, com assunto, dificuldade, gabarito e justificativa rastreáveis.</p></article>
        <article className="resource-card"><div className="resource-icon"><Gauge size={19} /></div><h3>Uso controlado</h3><p>Até 5 solicitações por usuário por dia, compartilhadas entre pesquisa e futuras gerações.</p></article>
      </div>

      <section className="resource-card ai-module-status">
        <div className="section-head"><div><p className="eyebrow">ESTADO DA IMPLEMENTAÇÃO</p><h2>Pesquisa pronta para fontes externas</h2></div><span className="pill">IA desativada</span></div>
        <p className="muted">A pesquisa usa o catálogo aberto Radar Concursos (CC BY 4.0) quando disponível. A pesquisa ampla na web é ativada somente quando a chave gratuita Tavily estiver configurada no servidor. Nenhuma chave fica exposta no navegador. A geração por IA continua desativada nesta etapa.</p>
        <div className="ai-status-row"><Clock3 size={16}/><span>O edital publicado pelo órgão prevalece em caso de divergência. Resultados de outros domínios precisam de conferência.</span></div>
      </section>
    </>
  );
}
