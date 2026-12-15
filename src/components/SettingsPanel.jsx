import React from 'react';
import { Check, Palette, Type, Rows3, Accessibility, RotateCcw } from 'lucide-react';

const themes = [
  { id:'petroleo', name:'Petróleo & âmbar', description:'Identidade principal da TRILORA', colors:['#142b32','#1d3b40','#d7ad63'] },
  { id:'azul', name:'Azul & ciano', description:'Visual frio, com destaque azul', colors:['#172b40','#223e55','#67c5d4'] },
  { id:'sage', name:'Sálvia', description:'Tons verdes suaves e naturais', colors:['#1c302e','#29443d','#a9c4a4'] },
  { id:'claro', name:'Claro', description:'Superfícies claras e contraste escuro', colors:['#edf2ef','#ffffff','#a77b36'] },
];

export default function SettingsPanel({ settings, onChange }) {
  const update = (patch) => onChange(current => ({ ...current, ...patch }));
  const reset = () => onChange({ theme:'petroleo', fontSize:'normal', density:'comfortable', reduceMotion:false });
  return <div className="settings-page">
    <div className="page-heading">
      <p className="eyebrow">PREFERÊNCIAS DA CONTA NESTE DISPOSITIVO</p>
      <h1>Configurações</h1>
      <p>Personalize a aparência e o conforto da sua área de estudos. As escolhas são salvas automaticamente neste navegador.</p>
    </div>
    <section className="settings-section">
      <div className="settings-section-heading"><span><Palette size={19}/></span><div><h2>Paleta de cores</h2><p>Escolha o ambiente visual que deixa sua leitura mais confortável.</p></div></div>
      <div className="settings-theme-grid">
        {themes.map(theme=><button type="button" key={theme.id} className={settings.theme===theme.id?'settings-theme-card selected':'settings-theme-card'} onClick={()=>update({theme:theme.id})} aria-pressed={settings.theme===theme.id}>
          <span className="settings-theme-preview">{theme.colors.map((color,index)=><i key={index} style={{backgroundColor:color}}/>)}</span>
          <span className="settings-theme-copy"><b>{theme.name}</b><small>{theme.description}</small></span>
          <span className="settings-theme-check">{settings.theme===theme.id&&<Check size={16}/>}</span>
        </button>)}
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
    <div className="settings-footer"><p>As preferências ficam vinculadas ao seu usuário neste navegador. Elas não alteram seus dados de estudo.</p><button type="button" className="secondary settings-reset" onClick={reset}><RotateCcw size={15}/> Restaurar padrão</button></div>
  </div>;
}
