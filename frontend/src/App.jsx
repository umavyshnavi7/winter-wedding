import {useEffect,useState} from 'react'
const API=import.meta.env.VITE_API_URL||''
const api=(p,o)=>fetch(API+'/api'+p,o).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})
const post=(p,b)=>api(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})})
const OFFLINE='The API is not reachable. Locally run: cd backend && uvicorn main:app --port 8000'

const Flower=({x,y,s=1,c='#f7b6c8',m='#f6d365'})=><g transform={`translate(${x} ${y}) scale(${s})`}>{[0,72,144,216,288].map(a=><ellipse key={a} cy="-8" rx="5" ry="8" fill={c} transform={`rotate(${a})`}/>)}<circle r="4" fill={m}/></g>
const PAL=['#f7b6c8','#c9b8f2','#fbd5b5','#fff','#a8dcc4']

/* Couple holding hands under a blossom arch in a glass globe, planner beside it */
function Scene(){
  const petals=Array.from({length:20},(_,i)=>({x:(i*53)%470+5,d:(i%7)*.8,c:PAL[i%5]}))
  const arch=[[92,236],[92,196],[100,146],[124,104],[160,72],[212,56],[264,72],[300,104],[324,146],[332,196],[332,236]]
  return <svg className="scene" viewBox="0 0 480 320" role="img" aria-label="A bride and groom holding hands under a flower arch while the wedding planner checks her list">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e3f6ec"/><stop offset=".6" stopColor="#d4ecef"/><stop offset="1" stopColor="#f3e6f4"/></linearGradient>
      <radialGradient id="glass" cx=".35" cy=".3"><stop offset="0" stopColor="#fff" stopOpacity=".75"/><stop offset="1" stopColor="#bfe5e0" stopOpacity=".25"/></radialGradient>
      <radialGradient id="glow"><stop offset="0" stopColor="#ffe9a8"/><stop offset="1" stopColor="#ffe9a8" stopOpacity="0"/></radialGradient></defs>
    <rect width="480" height="320" fill="url(#sky)"/>
    {petals.map((f,i)=><ellipse key={i} className="flake" cx={f.x} cy="-8" rx="3.6" ry="2.2" fill={f.c} style={{animationDelay:f.d+'s'}}/>)}
    <circle cx="212" cy="170" r="142" fill="url(#glass)" stroke="#6bb6b0" strokeWidth="1.6"/>
    <g fill="none" stroke="#6bb6b0" strokeWidth="1" opacity=".55"><ellipse cx="212" cy="170" rx="142" ry="46"/><ellipse cx="212" cy="120" rx="118" ry="30"/><ellipse cx="212" cy="222" rx="118" ry="30"/><ellipse cx="212" cy="170" rx="96" ry="142"/><ellipse cx="212" cy="170" rx="46" ry="142"/></g>
    <circle cx="212" cy="26" r="40" fill="url(#glow)" className="pulse"/>
    <path d="M200 30a14 14 0 1 1 24 0c-4 5-4 8-4 12h-16c0-4 0-7-4-12z" fill="#fff4c4" stroke="#f2b441" strokeWidth="2"/><rect x="206" y="44" width="12" height="5" rx="2" fill="#6b7f86"/>
    <path d="M92 290V170a120 120 0 0 1 240 0V290" fill="none" stroke="#7fcf9e" strokeWidth="9" strokeLinecap="round"/>
    {arch.map(([x,y],i)=><Flower key={i} x={x} y={y} s={i%3?1:1.25} c={PAL[i%3]}/>)}
    <ellipse cx="212" cy="294" rx="86" ry="9" fill="#b98a6a"/><ellipse cx="212" cy="290" rx="86" ry="7" fill="#8fd19e"/>
    {[[110,288],[150,290],[270,290],[318,288]].map(([x,y],i)=><Flower key={i} x={x} y={y} s=".8" c={PAL[(i+1)%3]}/>)}
    <g className="bob">
      <path d="M140 288l9-150h46l9 150z" fill="#fbeedd"/><rect x="170" y="140" width="4" height="146" fill="#f2c88b"/>
      <path d="M152 148l-6 70" stroke="#fbeedd" strokeWidth="13" strokeLinecap="round"/>
      <g className="tilt-a"><circle cx="172" cy="112" r="21" fill="#d9a07f"/><path d="M149 108a23 19 0 0 1 46 0z" fill="#f08fa8"/><rect x="147" y="102" width="50" height="9" rx="4" fill="#f7b6c8"/><rect x="169" y="86" width="6" height="14" fill="#fffaf2"/><circle cx="165" cy="116" r="2" fill="#23403d"/><circle cx="179" cy="116" r="2" fill="#23403d"/><path d="M166 124q6 4 12 0" stroke="#23403d" fill="none" strokeWidth="1.6"/></g>
      <path d="M262 288l-50 0 20-148h30z" fill="#f4a9c4"/><path d="M212 288h50" stroke="#fff" strokeWidth="5"/><path d="M236 140l36 60-12 8-34-58z" fill="#c9b8f2" opacity=".8"/>
      <path d="M268 150l6 66" stroke="#d9a07f" strokeWidth="11" strokeLinecap="round"/>
      <g className="tilt-b"><circle cx="246" cy="112" r="20" fill="#d9a07f"/><path d="M224 110a22 21 0 0 1 44 0v6h-44z" fill="#c9b8f2"/><path d="M224 112a22 22 0 0 1 44 0" fill="none" stroke="#fff" strokeWidth="3"/><Flower x="246" y="98" s=".6" c="#f7b6c8"/><circle cx="240" cy="118" r="2" fill="#23403d"/><circle cx="253" cy="118" r="2" fill="#23403d"/><path d="M241 126q5 4 10 0" stroke="#b03a63" fill="none" strokeWidth="1.6"/></g>
      <path d="M196 152q16 28 18 48" stroke="#fbeedd" strokeWidth="11" strokeLinecap="round" fill="none"/>
      <path d="M240 152q-14 28-22 48" stroke="#d9a07f" strokeWidth="10" strokeLinecap="round" fill="none"/>
      <circle cx="216" cy="204" r="9" fill="#d9a07f" stroke="#fff" strokeWidth="3"/>
    </g>
    {[0,1,2].map(i=><path key={i} className="heart" style={{animationDelay:i*.9+'s'}} d="M216 176c-6-8-16-2-10 6l10 9 10-9c6-8-4-14-10-6z" fill="#f48fb1"/>)}
    <g className="orbit">{[['#5b8def',-150,0],['#f0907f',150,-30],['#4aa3a0',-140,50],['#f2b441',-145,-60],['#3d9e6a',140,80]].map(([c,dx,dy],i)=><circle key={i} cx={212+dx} cy={170+dy} r="8" fill={c} stroke="#fff" strokeWidth="3"/>)}</g>
    <g className="bob2">
      <path d="M372 150h48l8 138h-64z" fill="#8fd1c4"/><path d="M366 288l8-60h44l8 60z" fill="#6c8fb0"/>
      <circle cx="396" cy="118" r="20" fill="#f0c5a5"/><path d="M376 114a20 20 0 0 1 40 0q-20-8-40 0z" fill="#7a4a3a"/><circle cx="396" cy="92" r="9" fill="#7a4a3a"/><Flower x="410" y="96" s=".55" c="#fbd5b5"/>
      <circle cx="390" cy="120" r="2" fill="#23403d"/><circle cx="403" cy="120" r="2" fill="#23403d"/><path d="M391 128q5 4 10 0" stroke="#23403d" fill="none" strokeWidth="1.6"/>
      <rect x="336" y="160" width="48" height="62" rx="8" fill="#fff" stroke="#6bb6b0" strokeWidth="2.5"/><rect x="352" y="154" width="16" height="9" rx="3" fill="#6bb6b0"/>
      {[0,1,2].map(i=><g key={i}><path className="tick" style={{animationDelay:i*.8+'s'}} d={`M342 ${178+i*14}l4 4 7-8`} stroke="#3d9e6a" strokeWidth="3" fill="none" strokeLinecap="round"/><path d={`M358 ${180+i*14}h20`} stroke="#9bb9b5" strokeWidth="2" strokeLinecap="round"/></g>)}
      <path d="M378 156l-26 30" stroke="#8fd1c4" strokeWidth="11" strokeLinecap="round"/>
      <g className="wave"><path d="M418 158l22-30" stroke="#8fd1c4" strokeWidth="11" strokeLinecap="round"/><circle cx="442" cy="124" r="6" fill="#f0c5a5"/><path d="M446 120l10-14" stroke="#f48fb1" strokeWidth="3" strokeLinecap="round"/></g>
    </g>
  </svg>
}

function Blooms(){
  const cluster=<><path d="M10 190C40 120 70 70 130 20" stroke="#8fd19e" strokeWidth="6" fill="none" strokeLinecap="round"/><Flower x="130" y="22" s="2.6" c="#f7b6c8"/><Flower x="84" y="74" s="2" c="#c9b8f2"/><Flower x="46" y="130" s="2.3" c="#fbd5b5"/><Flower x="30" y="176" s="1.6" c="#f7b6c8"/></>
  return <div className="blooms" aria-hidden="true"><i className="blob b1"/><i className="blob b2"/><i className="blob b3"/>
    <svg className="corner tl" viewBox="0 0 200 200">{cluster}</svg><svg className="corner br" viewBox="0 0 200 200">{cluster}</svg></div>
}

function Nav({go}){
  return <header className="nav"><button className="logo" onClick={()=>go('home')}><span className="mark">✿</span>HEARTH<b>SEAT</b></button>
    <nav><a href="#how">How it works</a><a href="#dash">Planner</a><a href="#rules">Rules</a>
      <button className="btn" onClick={()=>go('lobby')}>Start a drill →</button></nav></header>
}

function Table({t,sel,hl,onPick}){
  const tags=[t.parties.some(p=>p.grand&&!p.late)&&'G',t.parties.some(p=>p.wheel)&&'♿',t.parties.some(p=>p.uncle)&&'U'].filter(Boolean).join(' ')
  const warm=Math.max(0,t.warm)
  return <button className={'tbl'+(t.cold?' cold':'')+(sel?' sel':'')+(hl?' hl':'')} onClick={onPick}
    style={t.cold?{}:{background:`color-mix(in srgb,#fdf8ee ${100-warm*70}%,#f5a24b)`}}>
    <b>T{t.id}</b><i>{tags}</i><small>{t.used}/10{t.cold?' · draught':''}</small><span className="fill"><u style={{width:t.used*10+'%'}}/></span></button>
}

function Dashboard(){
  const [d,setD]=useState(null),[sel,setSel]=useState(null),[err,setErr]=useState('')
  const run=p=>p.then(r=>{setD(r);setErr('')}).catch(()=>setErr(OFFLINE))
  useEffect(()=>{run(api('/plan'))},[])
  const grid=[]
  if(d)for(let r=0;r<7;r++)for(let c=0;c<8;c++){
    if(c==2||c==5){grid.push(<div key={r+'-'+c} className="aisle"/>);continue}
    const t=d.tables[r*6+(c<2?c:c<5?c-1:c-2)]
    grid.push(<Table key={t.id} t={t} sel={sel?.id===t.id} hl={d.highlight.includes(t.id)} onPick={()=>setSel(t)}/>)}
  const k=d?.summary
  return <section id="dash" className="sec"><div className="stamp">PLANNER DASHBOARD / 01</div>
    <h2>THE PLANNER <span className="pu">HAS THE LIST.</span></h2>
    {err&&<p className="err">{err}</p>}
    <div className="dgrid">
      <div className="card dark"><div className="cardhead"><span>WEDDING PLANNER + THE COUPLE</span><span className="live">● ON DUTY</span></div><Scene/></div>
      <div className="kpis">{[[k?.seated,'guests seated'],[k?.tables_used,'tables in use'],[k&&`${k.rules_met}/${k.rules_total}`,'rules met'],[k?.draughty,'tables in the draught']].map(([v,l])=>
        <div className="card kpi" key={l}><strong>{v??'–'}</strong><span>{l}</span></div>)}
        <div className="card actions"><button className="btn" onClick={()=>run(post('/late-rsvp',{fair:d?.mode.fair,seed:d?.mode.seed}))}>Late RSVP: family of 6</button>
          {d&&<button className={'btn ghost'+(d.mode.fair?' on':'')} onClick={()=>{setSel(null);run(post('/mode',{fair:!d.mode.fair,seed:1}))}}>Fair mode: {d.mode.fair?'ON':'OFF'}</button>}
          {d?.mode.fair&&<button className="btn ghost" onClick={()=>{setSel(null);run(post('/mode',{fair:true,seed:d.mode.seed%97+1}))}}>🎲 Redraw lottery</button>}
          <button className="btn ghost" onClick={()=>{setSel(null);run(post('/reset',{fair:d.mode.fair,seed:d.mode.seed}))}}>Reset plan</button>
          <p className="note" aria-live="polite">{d?.note}</p></div>
        {d&&<div className="card fair"><div className="cardhead"><span>FAIRNESS</span><span>{d.mode.fair?'LOTTERY #'+d.mode.seed:'LARGEST FIRST'}</span></div>
          <div className="bars">{[['Big families (5+)',d.fairness.avg_big],['Small families (under 5)',d.fairness.avg_small]].map(([l,v])=><label key={l}>{l}<span><u style={{width:v+'%'}}/></span><b>{v}</b></label>)}</div>
          <p className="fnote">Warmth gap: <b>{d.fairness.gap} pts</b> (lower is fairer). Coldest family: <b>{d.fairness.coldest.name}</b>, {d.fairness.coldest.score}/100.</p></div>}</div>
    </div>
    {d&&<div className="dgrid two"><div className="card"><div className="cardhead"><span>SEATING PLAN</span><span>FIREPLACES ▲ / DRAUGHTY DOOR ◀</span></div>
        <div className="stage">STAGE</div><div className="hall">{grid}</div></div>
      <div id="rules" className="card"><div className="cardhead"><span>RULES</span></div>
        {d.checks.map(c=><div className="rule" key={c.rule}><b className={c.ok?'ok':'no'}>{c.ok?'✓':'✕'}</b><div>{c.rule}<small>{c.detail}</small></div></div>)}
        <div className="cardhead mt"><span>{sel?`TABLE ${sel.id} · ${sel.used}/10`:'SELECT A TABLE'}</span></div>
        {sel&&d.tables[sel.id-1].parties.map(p=><div className="row" key={p.name}><span>{p.name}{p.wheel?' ♿':''}</span><b>{p.size}{!p.grand&&!p.wheel&&!p.uncle&&!p.late?` · ✦${p.score}`:''}</b></div>)}</div></div>}
  </section>
}

function Home({go}){
  return <><div className="hero"><div>
      <div className="tags"><span className="tag y">WINTER WEDDING DRILL</span><span className="tag">3D IN THE BROWSER</span></div>
      <h1>400 guests.<br/>One <em>warm</em><br/><span className="hl">hall.</span></h1>
      <p className="lead">Seat the whole wedding without a single clash. Grandparents sit away from the draught, wheelchairs get room on the aisle, and the two uncles stay at opposite ends. When a family RSVPs late, the planner reshuffles as few people as possible.</p>
      <div className="row2"><button className="btn big" onClick={()=>go('lobby')}>Start a drill →</button></div></div>
    <div className="frame"><div className="cardhead dark"><span>❄ WINTER HALL IN BLOOM</span><span className="live">● DRILL LIVE</span></div><Scene/>
      <span className="sticker">HOLDING HANDS, HOLDING THE LIST</span></div></div>
    <section id="how" className="sec"><div className="stamp">HOW IT WORKS</div><h2>THREE MOVES. <span className="or">ZERO</span> CLASHES.</h2>
      <div className="three">{[['Survey','Find the warm tables by the fire and mark the draughty ones by the door.'],['Seat','Grandparents, then wheelchairs, then the two uncles, then everyone else, largest families first.'],['Replan','A late family arrives and the smallest possible reshuffle makes room.']].map(([a,b],i)=>
        <div className="card" key={a}><span className="num">0{i+1}</span><h3>{a}</h3><p>{b}</p></div>)}</div></section>
    <Dashboard/></>
}

function Lobby({go}){
  return <section className="sec lobby"><button className="back" onClick={()=>go('home')}>← BACK TO BASE</button>
    <div className="stamp">LOBBY TERMINAL / 02</div><div className="lobbytop"><h2>Set the hall <em>in bloom.</em></h2>
    <p className="quote">Press start. The hall fills with all 400 guests and the planner talks you through each rule.</p></div>
    <div className="two2" style={{gridTemplateColumns:"minmax(0,640px)"}}><div className="card white"><div className="cardhead"><span>NEW DRILL</span><span className="pu">READY</span></div>
      <p>You are the planner. The drill seats the full winter hall.</p><div className="box">400 guests · 42 tables · 2 uncles · 8 wheelchair families</div>
      <button className="btn" onClick={()=>go('drill')}>START THE DRILL →</button></div></div></section>
}

function Drill({code,go}){
  return <div className="drill"><div className="drillbar"><button className="back" onClick={()=>go('home')}>← BACK TO BASE</button></div>
    <iframe src="/animation.html" title="HearthSeat seating drill animation"/></div>
}

export default function App(){
  const [v,setV]=useState({page:'home',code:''})
  const go=(page,code='')=>{setV({page,code});window.scrollTo(0,0)}
  if(v.page==='drill')return <Drill code={v.code} go={go}/>
  return <><Blooms/><Nav go={go}/><main>{v.page==='lobby'?<Lobby go={go}/>:<Home go={go}/>}</main></>
}
