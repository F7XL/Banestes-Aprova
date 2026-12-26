import React, { useState } from 'react';
import { Check, Palette, Type, Rows3, Accessibility, RotateCcw, UserRound, LockKeyhole, Sun, Moon } from 'lucide-react';
import { DEFAULT_PREFERENCES, MODES, PALETTES, getPaletteSwatches } from '../lib/theme-palettes.js';

export default function SettingsPanel({ settings, onChange, user, onSetUsername, usernameBusy, usernameError, usernameNotice, onChangePassword, passwordBusy, passwordError, passwordNotice }) {
  const [usernameInput, setUsernameInput] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const update = (patch) => onChange(current => ({ ...current, ...patch }));
  const reset = () => onChange({ ...DEFAULT_PREFERENCES });
  const palette = settings.palette || DEFAULT_PREFERENCES.palette;
  const mode = settings.mode || DEFAULT_PREFERENCES.mode;
  return <div className="settings-page">
    <div className="page-heading">
      <p className="eyebrow">PREFERÊNCIAS DA CONTA NESTE DISPOSITIVO</p>
      <h1>Configurações</h1>
      <p>Personalize a aparência e o conforto da sua área de estudos. As escolhas são salvas automaticamente neste navegador.</p>
    </div>
    <section className="settings-section settings-account-section">
      <div className="settings-section-heading"><span><UserRound size={19}/></span><div><h2>Conta e nome de usuário</h2><p>Gerencie a forma como você acessa a TRILORA.</p></div></div>
      <div className="settings-account-details">
        <div><small>E-mail da conta</small><b>{user?.email || 'Não disponível'}</b></div>
        <div><small>Nome de usuário</small><b>{user?.user_metadata?.username ? '@' + user.user_metadata.username : 'Ainda não definido'}</b></div>
      </div>
      {user?.user_metadata?.username ? <p className="settings-account-success">Seu nome de usuário já está ativo. Você pode utilizá-lo ou continuar entrando com seu e-mail.</p> : <form className="settings-username-form" onSubmit={async (event) => { event.preventDefault(); const result = await onSetUsername(usernameInput); if (!result?.error) setUsernameInput(''); }}>
        <label htmlFor="settings-username">Escolha seu nome de usuário</label>
        <div className="settings-username-input"><span>@</span><input id="settings-username" name="username" autoComplete="username" minLength={3} maxLength={20} pattern="[a-zA-Z0-9][a-zA-Z0-9._-]{2,19}" value={usernameInput} onChange={event=>setUsernameInput(event.target.value.toLowerCase())} placeholder="seu.usuario" required disabled={usernameBusy}/><button className="primary" type="submit" disabled={usernameBusy || usernameInput.trim().length<3}>{usernameBusy?'Salvando…':'Salvar nome de usuário'}</button></div>
        <small>De 3 a 20 caracteres. Use letras sem acento, números, ponto, hífen ou sublinhado. O nome será exclusivo e não poderá ser alterado por este fluxo.</small>
      </form>}
      {usernameError && <p className="settings-account-error" role="alert">{usernameError}</p>}
      {usernameNotice && <p className="settings-account-success" role="status">{usernameNotice}</p>}
    </section>
    
    <section className="settings-section settings-password-section">
      <div className="settings-section-heading"><span><LockKeyhole size={19}/></span><div><h2>Alterar senha</h2><p>Atualize a senha usada para entrar na sua conta TRILORA.</p></div></div>
      <form className="settings-password-form" onSubmit={async event => {
        event.preventDefault();
        const result = await onChangePassword(currentPassword, newPassword, confirmNewPassword);
        if (!result?.error) { setCurrentPassword(''); setNewPassword(''); setConfirmNewPassword(''); }
      }}>
        <label>Senha atual<input type="password" autoComplete="current-password" value={currentPassword} onChange={event=>setCurrentPassword(event.target.value)} required disabled={passwordBusy}/></label>
        <label>Nova senha<input type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={event=>setNewPassword(event.target.value)} required disabled={passwordBusy}/></label>
        <label>Confirmar nova senha<input type="password" autoComplete="new-password" minLength={8} value={confirmNewPassword} onChange={event=>setConfirmNewPassword(event.target.value)} required disabled={passwordBusy}/></label>
        <small>A nova senha deve ter pelo menos 8 caracteres. Sua senha atual será verificada antes da alteração.</small>
        <button className="primary" type="submit" disabled={passwordBusy || !currentPassword || newPassword.length<8 || !confirmNewPassword}>{passwordBusy?'Alterando…':'Alterar senha'}</button>
      </form>
      {passwordError && <p className="settings-account-error" role="alert">{passwordError}</p>}
      {passwordNotice && <p className="settings-account-success" role="status">{passwordNotice}</p>}
    </section>
<section className="settings-section">
      <div className="settings-section-heading"><span><Palette size={19}/></span><div><h2>Paleta de cores</h2><p>Escolha a paleta da área de estudos. O modo claro ou escuro é definido à parte.</p></div></div>
      <div className="settings-theme-grid" role="group" aria-label="Paleta de cores">
        {PALETTES.map(item=><button type="button" key={item.id} className={palette===item.id?'settings-theme-card selected':'settings-theme-card'} onClick={()=>update({palette:item.id})} aria-pressed={palette===item.id}>
          <span className="settings-theme-preview" aria-hidden="true">{getPaletteSwatches(item.id, mode).map((color,index)=><i key={index} style={{backgroundColor:color}}/>)}</span>
          <span className="settings-theme-copy"><b>{item.name}{item.recommended?' · padrão':''}</b><small>{item.description}</small></span>
          <span className="settings-theme-check">{palette===item.id&&<Check size={16}/>}</span>
        </button>)}
      </div>
    </section>
    <section className="settings-section">
      <div className="settings-section-heading"><span>{mode==='escuro'?<Moon size={19}/>:<Sun size={19}/>}</span><div><h2>Modo</h2><p>Alterne entre Claro e Escuro sem mudar a paleta escolhida.</p></div></div>
      <div className="settings-choice-row" role="group" aria-label="Modo de exibição">
        {MODES.map(item=><button type="button" key={item.id} className={mode===item.id?'settings-choice active':'settings-choice'} onClick={()=>update({mode:item.id})} aria-pressed={mode===item.id}>{item.name}</button>)}
      </div>
    </section>
    <section className="settings-section">
      <div className="settings-section-heading"><span><Type size={19}/></span><div><h2>Tamanho do texto</h2><p>Ajuste a leitura sem alterar o conteúdo das aulas.</p></div></div>
      <div className="settings-choice-row">
        {[['small','Pequeno'],['normal','Padrão'],['large','Grande']].map(([value,label])=><button type="button" key={value} className={settings.fontSize===value?'settings-choice active':'settings-choice'} onClick={()=>update({fontSize:value})} aria-pressed={settings.fontSize===value}>{label}</button>)}
      </div>
    </section>
    <section className="settings-section">
      <div className="settings-section-heading"><span><Rows3 size={19}/></span><div><h2>Densidade da interface</h2><p>Defina o espaçamento entre cards e elementos.</p></div></div>
      <div className="settings-choice-row">
        {[['comfortable','Confortável'],['compact','Compacta']].map(([value,label])=><button type="button" key={value} className={settings.density===value?'settings-choice active':'settings-choice'} onClick={()=>update({density:value})} aria-pressed={settings.density===value}>{label}</button>)}
      </div>
    </section>
    <section className="settings-section settings-accessibility">
      <div className="settings-section-heading"><span><Accessibility size={19}/></span><div><h2>Conforto e acessibilidade</h2><p>Reduza animações e transições da interface.</p></div></div>
      <label className="settings-toggle"><span><b>Reduzir movimento</b><small>Desativa transições decorativas sempre que possível.</small></span><input type="checkbox" checked={Boolean(settings.reduceMotion)} onChange={event=>update({reduceMotion:event.target.checked})}/><i/></label>
    </section>
    <div className="settings-footer"><p>As preferências ficam salvas neste navegador e neste dispositivo. Elas não alteram seus dados de estudo e não são sincronizadas automaticamente com outros dispositivos.</p><button type="button" className="secondary settings-reset" onClick={reset}><RotateCcw size={15}/> Restaurar padrão</button></div>
  </div>;
}
