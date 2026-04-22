// All 7 rooms + hallway + finale in one file

// ── Shared primitives ──────────────────────────────────────
function Btn({ children, onClick, primary=true, style, ...r }) {
  return <button onClick={onClick} {...r} style={{
    fontFamily: T.sans, fontSize: 12, letterSpacing: '0.18em', fontWeight: 700,
    textTransform: 'uppercase', padding: '16px 28px',
    background: primary ? T.ink : 'transparent', color: primary ? T.paper : T.ink,
    border: primary ? 'none' : `1.5px solid ${T.ink}`, cursor: 'pointer', borderRadius: 0,
    transition: 'transform .2s', ...style,
  }} onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
    onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}>{children}</button>;
}
function Lbl({ children, color=T.muted, style }) {
  return <div style={{ fontFamily: T.sans, fontSize: 11, letterSpacing: '0.22em', fontWeight: 600, color, textTransform:'uppercase', ...style }}>{children}</div>;
}
function RoomHeader({ m, stepN, total, onBack, dark=false }) {
  const ink = dark ? T.paper : T.ink;
  const muted = dark ? T.paper + 'aa' : T.muted;
  return <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:40, flexWrap:'wrap', gap:16 }}>
    <button onClick={onBack} style={{ background:'none', border:'none', cursor:'pointer', fontFamily: T.mono, fontSize:11, letterSpacing:'0.18em', color: muted }}>← До коридору</button>
    <div style={{ display:'flex', alignItems:'center', gap:14 }}>
      <div style={{ width:44, height:44, borderRadius:'50%', background: m.color, color: T.paper, display:'flex', alignItems:'center', justifyContent:'center', fontFamily: T.serif, fontSize:20, fontStyle:'italic' }}>{m.initials}</div>
      <div>
        <div style={{ fontFamily: T.serif, fontSize:22, fontStyle:'italic', color: ink }}>Кімната {m.name}</div>
        <Lbl color={muted}>{m.role}</Lbl>
      </div>
    </div>
    <Lbl color={muted}>{String(stepN).padStart(2,'0')} / {String(total).padStart(2,'0')}</Lbl>
  </div>;
}

// ── Room 1 — Ольга: унлок фотопленкою ─────────────────────
function RoomOlga({ m, onDone, sounds, stepN, total, onBack }) {
  const [revealed, setRevealed] = useState(false);
  const [scratched, setScratched] = useState(0);
  const need = 60;
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  useEffect(() => {
    const c = canvasRef.current; const w = wrapRef.current; if (!c || !w) return;
    const ctx = c.getContext('2d');
    const rs = () => {
      const r = w.getBoundingClientRect();
      c.width = r.width; c.height = r.height;
      c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
      ctx.fillStyle = m.color; ctx.fillRect(0,0,c.width,c.height);
      ctx.font = `italic 600 28px ${T.serif}`; ctx.fillStyle = T.paper; ctx.textAlign='center';
      ctx.fillText('стерти пальцем, щоб відкрити', c.width/2, c.height/2 - 8);
      ctx.font = `500 13px ${T.mono || 'monospace'}`; ctx.fillStyle = T.paper + 'cc';
      ctx.fillText(`ЛИСТ · ${m.name.toUpperCase()}`, c.width/2, c.height/2 + 22);
    };
    rs();
    const ro = new ResizeObserver(rs); ro.observe(w);
    let drawing = false;
    const draw = (e) => {
      if (!drawing) return;
      const r = c.getBoundingClientRect();
      const x = (e.touches?e.touches[0].clientX:e.clientX)-r.left;
      const y = (e.touches?e.touches[0].clientY:e.clientY)-r.top;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(x,y,30,0,Math.PI*2); ctx.fill();
      // compute %
      const img = ctx.getImageData(0,0,c.width,c.height).data;
      let cleared=0; for (let i=3;i<img.length;i+=4*30) if (img[i]<30) cleared++;
      const pct = cleared / (img.length/(4*30)) * 100;
      setScratched(pct);
      if (pct > need && !revealed) { setRevealed(true); sounds.open(); }
    };
    const start=(e)=>{drawing=true;draw(e);}; const end=()=>drawing=false;
    c.addEventListener('mousedown',start); c.addEventListener('mousemove',draw); c.addEventListener('mouseup',end); c.addEventListener('mouseleave',end);
    c.addEventListener('touchstart',start,{passive:true}); c.addEventListener('touchmove',draw,{passive:true}); c.addEventListener('touchend',end);
  }, []);

  return <div style={{ padding:'clamp(24px,5vw,60px)', minHeight:'100vh', background: T.paper }}>
    <div style={{ maxWidth:900, margin:'0 auto' }}>
      <RoomHeader m={m} stepN={stepN} total={total} onBack={onBack}/>
      <div style={{ fontFamily: T.serif, fontSize:'clamp(32px,5vw,56px)', lineHeight:1, marginBottom:20, color: T.ink }}>
        Настя, я написала тобі <em style={{ color: m.color }}>листа</em>.
      </div>
      <div style={{ fontFamily: T.serif, fontStyle:'italic', color: T.muted, fontSize:18, marginBottom:24 }}>
        Стирай шар пальцем — там усе, що хотіла сказати.
      </div>

      <div ref={wrapRef} style={{ position:'relative', background: T.bg, padding:'clamp(20px,3vw,40px)', overflow:'hidden' }}>
        <div style={{ fontFamily: T.serif, fontSize:'clamp(15px,1.7vw,17px)', lineHeight:1.6, color: T.ink, whiteSpace:'pre-line' }}>
          {m.letter}
        </div>
        {!revealed && <canvas ref={canvasRef} style={{
          position:'absolute', inset:0, cursor:'grab', touchAction:'none',
        }}/>}
      </div>

      {revealed && <div style={{ marginTop:32, display:'flex', justifyContent:'flex-end' }}>
        <Btn onClick={() => { sounds.click(); onDone(m.id); }}>Далі → кімната Ольги</Btn>
      </div>}
    </div>
  </div>;
}

// ── Room 2 — Олег: кодове слово ─────────────────────────────
function RoomOleg({ m, onDone, sounds, stepN, total, onBack }) {
  const [val, setVal] = useState('');
  const [state, setState] = useState('idle');
  const answer = 'kamanication';
  const submit = () => {
    if (val.trim().toLowerCase() === answer) { setState('right'); sounds.success(); }
    else { setState('wrong'); sounds.wrong(); setTimeout(()=>setState('idle'),500); }
  };
  return <div style={{ padding:'clamp(24px,5vw,60px)', minHeight:'100vh', background: T.ink, color: T.paper }}>
    <div style={{ maxWidth:900, margin:'0 auto' }}>
      <RoomHeader m={m} stepN={stepN} total={total} onBack={onBack} dark={true}/>
      <div style={{ fontFamily: T.serif, fontSize:'clamp(30px,4.5vw,52px)', lineHeight:1.05, marginBottom:20 }}>
        Босс, <em style={{ color: T.accent2, fontStyle:'italic' }}>кодове слово</em>.<br/>
        Назва того, що ти створила першим.
      </div>
      <div style={{ fontFamily: T.serif, fontStyle:'italic', opacity:.7, fontSize:17, marginBottom:32, maxWidth:500 }}>
        Пишеться латиною, одним словом. Ми всі там живемо. Ти, до речі, це на футболці носиш.
      </div>
      <div style={{ display:'flex', border:`1px solid ${state==='wrong'?'#FF6B6B':T.paper+'55'}`, animation: state==='wrong'?'sh .3s':'none' }}>
        <input value={val} onChange={e=>setVal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()}
          placeholder="k _ _ _ _ _ _ _ _ _ _ _"
          style={{ flex:1, background:'transparent', border:'none', outline:'none', color: T.paper, fontFamily: T.mono, fontSize:22, padding:'18px 24px', letterSpacing:'0.12em' }}/>
        <button onClick={submit} style={{ background: T.accent2, color: T.ink, border:'none', padding:'0 32px', fontFamily: T.sans, fontSize:12, letterSpacing:'0.2em', fontWeight:700, cursor:'pointer' }}>ВВЕСТИ</button>
      </div>
      {state==='right' && <div style={{ marginTop:32 }}>
        <div style={{ fontFamily: T.serif, fontStyle:'italic', fontSize:20, color: T.accent2, marginBottom:24, whiteSpace:'pre-line' }}>
          Пароль прийнято. Ось що я хотів сказати:{'\n\n'}{m.letter}
        </div>
        <Btn onClick={()=>{sounds.click();onDone(m.id);}} style={{ background: T.accent2, color: T.ink }}>Далі → кімната Віки</Btn>
      </div>}
      {state==='wrong' && <div style={{ marginTop:16, fontFamily: T.mono, fontSize:12, color:'#FF6B6B', letterSpacing:'0.1em' }}>× НЕ ЗБІГАЄТЬСЯ</div>}
      <style>{`@keyframes sh{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`}</style>
    </div>
  </div>;
}

// ── Room 3 — Віка: викладання літер слова ──────────────────
function RoomVika({ m, onDone, sounds, stepN, total, onBack }) {
  const target = 'ВАНЛАВ'.split('');
  const pool = useMemo(() => ['В','А','Н','Л','А','В','М','О','К','Р','Е','Т'].sort(()=>Math.random()-0.5), []);
  const [placed, setPlaced] = useState([]);
  const solved = placed.length === target.length && placed.every((l,i)=>l===target[i]);
  const addLetter = (l, idx) => {
    if (placed.length >= target.length) return;
    if (l === target[placed.length]) { setPlaced(p=>[...p,l]); sounds.soft(); }
    else sounds.wrong();
  };
  useEffect(() => { if (solved) sounds.success(); }, [solved]);
  return <div style={{ padding:'clamp(24px,5vw,60px)', minHeight:'100vh', background: T.bg }}>
    <div style={{ maxWidth:900, margin:'0 auto' }}>
      <RoomHeader m={m} stepN={stepN} total={total} onBack={onBack}/>
      <div style={{ fontFamily: T.serif, fontSize:'clamp(30px,4.5vw,52px)', lineHeight:1.05, marginBottom:20, color: T.ink }}>
        Склади слово, яким я тебе <em style={{ color: m.color, fontStyle:'italic' }}>описую команді</em>.
      </div>
      <div style={{ fontFamily: T.serif, fontStyle:'italic', color: T.muted, fontSize:17, marginBottom:28 }}>
        Підказка: дві короткі англ. слова → одне. Про тебе.
      </div>

      {/* slots */}
      <div style={{ display:'flex', gap:10, marginBottom:28, flexWrap:'wrap' }}>
        {target.map((c, i) => (
          <div key={i} style={{
            width:64, height:76, border:`1.5px solid ${T.ink}`,
            display:'flex', alignItems:'center', justifyContent:'center',
            fontFamily: T.serif, fontSize:40, color: T.ink,
            background: placed[i] ? m.color : 'transparent',
            color: placed[i] ? T.paper : T.ink,
          }}>{placed[i] || ''}</div>
        ))}
      </div>

      <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:32 }}>
        {pool.map((l, i) => (
          <button key={i} onClick={()=>addLetter(l,i)} style={{
            width:52, height:60, border:`1px solid ${T.ink}55`, background: T.paper, cursor:'pointer',
            fontFamily: T.serif, fontSize:28, color: T.ink,
          }}>{l}</button>
        ))}
      </div>

      {solved && <div style={{ background: T.paper, padding:28, borderTop:`3px solid ${m.color}` }}>
        <div style={{ fontFamily: T.serif, fontStyle:'italic', fontSize:17, color: T.ink, lineHeight:1.6, whiteSpace:'pre-line', marginBottom:24 }}>
          {m.letter}
        </div>
        <Btn onClick={()=>{sounds.click();onDone(m.id);}}>Далі → кімната Маріни</Btn>
      </div>}
    </div>
  </div>;
}

// ── Room 4 — Марго: сімейне досьє (quiz) ────────────────────
function RoomMargo({ m, onDone, sounds, stepN, total, onBack }) {
  const qs = [
    { q: 'Скільки у тебе донечок?', opts:['1','2','3'], correct:1 },
    { q: 'Як звати найменшу?', opts:['Агата','Емма','Єва'], correct:1 },
    { q: 'Скільки ти ведеш агентств?', opts:['Одне','Два','Три'], correct:1 },
  ];
  const [a, setA] = useState(Array(qs.length).fill(null));
  const pick = (i,o) => { if (a[i]!==null) return; const n=[...a]; n[i]=o; setA(n); o===qs[i].correct?sounds.success():sounds.wrong(); };
  const done = a.every(x=>x!==null);
  return <div style={{ padding:'clamp(24px,5vw,60px)', minHeight:'100vh', background: T.paper }}>
    <div style={{ maxWidth:900, margin:'0 auto' }}>
      <RoomHeader m={m} stepN={stepN} total={total} onBack={onBack}/>
      <div style={{ fontFamily: T.serif, fontSize:'clamp(30px,4.5vw,52px)', lineHeight:1.05, marginBottom:20, color: T.ink }}>
        Родинний <em style={{ color: m.color, fontStyle:'italic' }}>контроль</em>.
      </div>
      <div style={{ fontFamily: T.serif, fontStyle:'italic', color: T.muted, fontSize:17, marginBottom:32 }}>
        Настя, три питання від тітки. Перевірмо, хто кого краще знає 😉
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:28 }}>
        {qs.map((q,i) => (
          <div key={i}>
            <div style={{ fontFamily: T.serif, fontSize:22, color: T.ink, marginBottom:12 }}>
              <em style={{ color: m.color, fontStyle:'italic' }}>0{i+1}.</em> {q.q}
            </div>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {q.opts.map((o,oi) => {
                const picked = a[i]===oi;
                const right = q.correct===oi;
                const locked = a[i]!==null;
                return <button key={oi} onClick={()=>pick(i,oi)} disabled={locked} style={{
                  padding:'12px 22px', border:`1.5px solid ${T.ink}`, cursor: locked?'default':'pointer',
                  background: locked && right ? m.color : locked && picked ? '#00000015' : 'transparent',
                  color: locked && right ? T.paper : T.ink,
                  fontFamily: T.sans, fontSize:14,
                }}>{o}</button>;
              })}
            </div>
          </div>
        ))}
      </div>
      {done && <div style={{ marginTop:40, padding:28, background: T.bg, borderLeft:`3px solid ${m.color}` }}>
        <div style={{ fontFamily: T.serif, fontStyle:'italic', fontSize:16, color: T.ink, lineHeight:1.6, whiteSpace:'pre-line', marginBottom:24 }}>
          {m.letter}
        </div>
        <Btn onClick={()=>{sounds.click();onDone(m.id);}}>Далі → кімната Олега</Btn>
      </div>}
    </div>
  </div>;
}

// ── Room 5 — Маріна: якою тебе бачить команда (collage) ─────
function RoomMarina({ m, onDone, sounds, stepN, total, onBack }) {
  const words = ['баланс','щирість','сила','ніжність','сміх','підтримка','натхнення','стиль','впевненість','спокій','тепло','любов'];
  const [picked, setPicked] = useState([]);
  const need = 5;
  const toggle = (w) => {
    if (picked.includes(w)) setPicked(p=>p.filter(x=>x!==w));
    else if (picked.length < need) { setPicked(p=>[...p,w]); sounds.soft(); }
  };
  const done = picked.length === need;
  return <div style={{ padding:'clamp(24px,5vw,60px)', minHeight:'100vh', background: T.bg }}>
    <div style={{ maxWidth:900, margin:'0 auto' }}>
      <RoomHeader m={m} stepN={stepN} total={total} onBack={onBack}/>
      <div style={{ fontFamily: T.serif, fontSize:'clamp(30px,4.5vw,52px)', lineHeight:1.05, marginBottom:20, color: T.ink }}>
        Обери <em style={{ color: m.color, fontStyle:'italic' }}>п'ять слів</em>,<br/>
        якими ти б описала себе.
      </div>
      <div style={{ fontFamily: T.serif, fontStyle:'italic', color: T.muted, fontSize:17, marginBottom:32 }}>
        А я покажу, як тебе бачимо ми. ({picked.length}/{need})
      </div>
      <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:32 }}>
        {words.map(w => {
          const on = picked.includes(w);
          return <button key={w} onClick={()=>toggle(w)} style={{
            padding:'12px 22px', fontFamily: T.serif, fontSize:18, fontStyle:'italic',
            border:`1.5px solid ${T.ink}`, cursor:'pointer',
            background: on ? m.color : 'transparent', color: on ? T.paper : T.ink,
            transition: 'all .2s',
          }}>{w}</button>;
        })}
      </div>
      {done && <div style={{ background: T.paper, padding:28, borderTop:`3px solid ${m.color}` }}>
        <Lbl>МИ БАЧИМО ТЕБЕ САМЕ ТАКОЮ</Lbl>
        <div style={{ fontFamily: T.serif, fontSize:22, fontStyle:'italic', color: T.ink, margin:'16px 0 24px' }}>
          {picked.join(' · ')}
        </div>
        <div style={{ fontFamily: T.serif, fontSize:16, color: T.ink, lineHeight:1.6, marginBottom:24 }}>
          {m.letter}
        </div>
        <Btn onClick={()=>{sounds.click();onDone(m.id);}}>Далі → кімната Люби</Btn>
      </div>}
    </div>
  </div>;
}

// ── Room 6 — Люба: сад побажань (посади 3 квітки) ──────────
function RoomLyuba({ m, onDone, sounds, stepN, total, onBack }) {
  const wishes = [
    'щоб Агата й Емма завжди були здорові',
    'щоб ти ніколи не втрачала себе в турботі',
    'щоб команда поруч тебе несла на руках',
    'щоб стиль і далі був твоїм підписом',
    'щоб агенції росли, як твої доньки',
    'щоб ти завжди сміялась так, як сміється Емма',
  ];
  const [planted, setPlanted] = useState([]);
  const need = 3;
  const plant = (i) => {
    if (planted.includes(i) || planted.length >= need) return;
    setPlanted(p=>[...p,i]); sounds.chime();
  };
  const done = planted.length === need;
  const flowerColors = ['#E8B4B8','#D4A373','#C9A8A0','#B5838D','#F2CC8F','#E29578'];
  return <div style={{ padding:'clamp(24px,5vw,60px)', minHeight:'100vh', background: T.paper }}>
    <div style={{ maxWidth:1000, margin:'0 auto' }}>
      <RoomHeader m={m} stepN={stepN} total={total} onBack={onBack}/>
      <div style={{ fontFamily: T.serif, fontSize:'clamp(30px,4.5vw,52px)', lineHeight:1.05, marginBottom:20, color: T.ink }}>
        Посади <em style={{ color: m.color, fontStyle:'italic' }}>три побажання</em> у свій сад.
      </div>
      <div style={{ fontFamily: T.serif, fontStyle:'italic', color: T.muted, fontSize:17, marginBottom:32 }}>
        Вибери ті, що для тебе зараз — найцінніші. ({planted.length}/{need})
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px,1fr))', gap:12, marginBottom:32 }}>
        {wishes.map((w,i) => {
          const on = planted.includes(i);
          return <button key={i} onClick={()=>plant(i)} disabled={on||planted.length>=need}
            style={{
              padding:'20px 22px', textAlign:'left', cursor: on||planted.length>=need?'default':'pointer',
              border:`1.5px solid ${T.ink}`, background: on ? T.bg : T.paper,
              fontFamily: T.serif, fontSize:16, color: T.ink,
              opacity: !on && planted.length>=need ? .4 : 1,
              display:'flex', alignItems:'center', gap:12,
            }}>
            <span style={{ fontSize:28 }}>{on ? '🌸' : '🌱'}</span>
            <span style={{ fontStyle:'italic' }}>{w}</span>
          </button>;
        })}
      </div>

      {/* Garden display */}
      <div style={{ background:`linear-gradient(180deg, ${T.bg} 0%, #9DB17C33 100%)`, padding:'40px 20px 20px', minHeight:140, borderTop:`2px solid ${T.ink}22`, display:'flex', alignItems:'flex-end', justifyContent:'center', gap:20, flexWrap:'wrap' }}>
        {planted.map((p, i) => (
          <svg key={i} width="60" height="100" viewBox="0 0 60 100" style={{ animation: `grow${i} .6s ease-out` }}>
            <line x1="30" y1="100" x2="30" y2="45" stroke="#6B7A4A" strokeWidth="3"/>
            <ellipse cx="18" cy="60" rx="8" ry="4" fill="#9DB17C" transform="rotate(-30 18 60)"/>
            <ellipse cx="42" cy="70" rx="8" ry="4" fill="#9DB17C" transform="rotate(30 42 70)"/>
            {[0,1,2,3,4].map(j => (
              <ellipse key={j} cx={30+Math.cos(j*1.25)*10} cy={40+Math.sin(j*1.25)*10} rx="8" ry="10" fill={flowerColors[p%flowerColors.length]}/>
            ))}
            <circle cx="30" cy="40" r="5" fill="#FFD166"/>
          </svg>
        ))}
        {!planted.length && <div style={{ fontFamily: T.serif, fontStyle:'italic', color: T.muted }}>— твій сад зараз порожній —</div>}
        <style>{`@keyframes grow0{from{transform:translateY(40px) scale(.3);opacity:0}to{transform:none;opacity:1}}@keyframes grow1{from{transform:translateY(40px) scale(.3);opacity:0}to{transform:none;opacity:1}}@keyframes grow2{from{transform:translateY(40px) scale(.3);opacity:0}to{transform:none;opacity:1}}`}</style>
      </div>

      {done && <div style={{ marginTop:32, background: T.bg, padding:28, borderLeft:`3px solid ${m.color}` }}>
        <div style={{ fontFamily: T.serif, fontSize:17, color: T.ink, lineHeight:1.6, marginBottom:24 }}>
          {m.letter}
        </div>
        <Btn onClick={()=>{sounds.click();onDone(m.id);}}>Далі → фінал ✦</Btn>
      </div>}
    </div>
  </div>;
}

// ── Room 7 — Настя: дзеркало (лист собі самій) ────────────
function RoomNastya({ m, onDone, sounds, stepN, total, onBack }) {
  const [text, setText] = useState(() => localStorage.getItem('mm_self_letter') || '');
  const [sealed, setSealed] = useState(() => !!localStorage.getItem('mm_self_sealed'));
  const prompts = [
    'За що я сьогодні вдячна собі',
    'Що я хочу пообіцяти собі на цей рік',
    'Що я більше не беру на себе',
    'Чого мені хочеться найбільше',
  ];
  const [prompt] = useState(() => prompts[Math.floor(Math.random()*prompts.length)]);
  const seal = () => {
    if (text.trim().length < 10) { sounds.wrong(); return; }
    localStorage.setItem('mm_self_letter', text);
    localStorage.setItem('mm_self_sealed', '1');
    setSealed(true); sounds.chime();
  };
  const unseal = () => { setSealed(false); localStorage.removeItem('mm_self_sealed'); };

  return <div style={{ padding:'clamp(24px,5vw,60px)', minHeight:'100vh', background:`linear-gradient(180deg, ${T.paper} 0%, #F0E4D7 100%)` }}>
    <div style={{ maxWidth:820, margin:'0 auto' }}>
      <RoomHeader m={m} stepN={stepN} total={total} onBack={onBack}/>
      <div style={{ fontFamily: T.serif, fontSize:'clamp(32px,5vw,56px)', lineHeight:1, marginBottom:16, color: T.ink }}>
        Це <em style={{ color: m.color, fontStyle:'italic' }}>дзеркало</em>.<br/>
        У ньому — ти.
      </div>
      <div style={{ fontFamily: T.serif, fontStyle:'italic', color: T.muted, fontSize:18, marginBottom:36, maxWidth:620 }}>
        {m.letter}
      </div>

      {!sealed ? <>
        <div style={{ background: T.paper, padding:'clamp(24px,3vw,36px)', border:`1.5px solid ${T.ink}22`, boxShadow:'0 2px 40px #0001' }}>
          <Lbl style={{ marginBottom:14, color: m.color }}>Лист собі · {new Date().toLocaleDateString('uk-UA')}</Lbl>
          <div style={{ fontFamily: T.serif, fontStyle:'italic', fontSize:22, color: T.ink, marginBottom:18, lineHeight:1.3 }}>
            {prompt}…
          </div>
          <textarea value={text} onChange={e=>setText(e.target.value)} autoFocus
            placeholder="почни писати тут…"
            style={{
              width:'100%', minHeight:180, border:'none', outline:'none', resize:'vertical',
              fontFamily: T.serif, fontSize:19, lineHeight:1.55, color: T.ink,
              background:'transparent', fontStyle: text?'normal':'italic',
            }}/>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:16, paddingTop:16, borderTop:`1px dashed ${T.ink}22` }}>
            <div style={{ fontFamily: T.mono, fontSize:11, letterSpacing:'0.15em', color: T.muted }}>
              {text.trim().length} СИМВОЛІВ
            </div>
            <Btn onClick={seal} style={{ background: m.color, color: T.paper }}>Запечатати лист ✦</Btn>
          </div>
        </div>
      </> : <>
        <div style={{ background: T.paper, padding:'clamp(28px,4vw,48px)', position:'relative', borderTop:`3px solid ${m.color}`, boxShadow:'0 2px 40px #0001' }}>
          <div style={{ position:'absolute', top:-18, right:30, width:60, height:60, borderRadius:'50%', background:m.color, color:T.paper, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:T.serif, fontStyle:'italic', fontSize:28, boxShadow:'0 4px 12px #0003' }}>✦</div>
          <Lbl style={{ color: m.color, marginBottom:14 }}>Запечатано · {new Date().toLocaleDateString('uk-UA')}</Lbl>
          <div style={{ fontFamily: T.serif, fontStyle:'italic', fontSize:22, color: T.muted, marginBottom:24, lineHeight:1.3 }}>
            {prompt}…
          </div>
          <div style={{ fontFamily: T.serif, fontSize:20, lineHeight:1.55, color: T.ink, whiteSpace:'pre-wrap' }}>
            {text}
          </div>
          <div style={{ fontFamily: T.serif, fontStyle:'italic', fontSize:18, color: m.color, marginTop:32, textAlign:'right' }}>
            — Настя, собі
          </div>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:24, flexWrap:'wrap', gap:12 }}>
          <button onClick={unseal} style={{ background:'none', border:'none', cursor:'pointer', fontFamily:T.mono, fontSize:11, letterSpacing:'0.15em', color: T.muted }}>
            ↻ переписати
          </button>
          <Btn onClick={()=>{sounds.click();onDone(m.id);}}>Далі → фінал ✦</Btn>
        </div>
      </>}
    </div>
  </div>;
}

Object.assign(window, { Btn, Lbl, RoomHeader, RoomOlga, RoomOleg, RoomVika, RoomMargo, RoomMarina, RoomLyuba, RoomNastya });
