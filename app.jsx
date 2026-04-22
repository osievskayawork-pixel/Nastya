// Hallway + Finale + App shell

function Hallway({ completed, onEnter, bgm, setBgm, sounds, onReset }) {
  const total = TEAM.length;
  const done = completed.length;
  const unlocked = done === total;

  return <div style={{
    minHeight: '100vh', background: T.ink, position: 'relative', overflow: 'hidden'
  }}>
    {/* Full-bleed photo backdrop */}
    <div style={{
      position: 'absolute', inset: 0,
      backgroundImage: 'url(assets/nastya.jpeg)',
      backgroundSize: 'cover', backgroundPosition: 'center 20%',
      filter: 'contrast(1.05) saturate(.9)'
    }} />
    {/* Warm wash + vignette */}
    <div style={{
      position: 'absolute', inset: 0,
      background: `linear-gradient(180deg, ${T.ink}44 0%, ${T.ink}88 55%, ${T.ink}ee 100%), radial-gradient(ellipse at center, transparent 30%, ${T.ink}aa 100%)`
    }} />

    {/* Content */}
    <div style={{ position: 'relative', zIndex: 2, minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: 'clamp(20px,4vw,40px)', fontWeight: "700", height: "1500.48px" }}>
      {/* Top bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ fontFamily: T.mono, fontSize: 11, letterSpacing: '0.25em', color: T.paper + 'aa' }}>
          MALOMAN · QUEST · 2026
        </div>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <button onClick={() => setBgm(!bgm)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: T.mono, fontSize: 11, letterSpacing: '0.18em', color: T.paper + 'aa' }}>
            {bgm ? '♪ МУЗИКА' : '♪ ВИМКН'}
          </button>
          <button onClick={onReset} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: T.mono, fontSize: 11, letterSpacing: '0.18em', color: T.paper + 'aa' }}>
            ↻ СКИНУТИ
          </button>
        </div>
      </div>

      {/* Hero headline — floating over photo */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '40px 0 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ fontFamily: T.mono, fontSize: 11, letterSpacing: '0.3em', color: T.paper + 'cc', marginBottom: 18 }}>
            ДО ДНЯ НАРОДЖЕННЯ · НАСТІ МАЛОМАН
          </div>
          <div style={{
            fontFamily: T.serif, fontSize: 'clamp(44px,8vw,120px)', lineHeight: .9,
            color: T.paper, letterSpacing: '-0.02em', fontWeight: 400,
            textShadow: `0 2px 20px ${T.ink}66`
          }}>
            З Днем<br />
            <em style={{ color: '#F2CC8F', fontStyle: 'italic' }}>народження,</em><br />
            Настя.
          </div>
          <div style={{
            fontFamily: T.serif, fontStyle: 'italic',
            fontSize: 'clamp(16px,1.8vw,20px)', color: T.paper + 'dd',
            maxWidth: 580, margin: '28px auto 0', lineHeight: 1.5
          }}>
            Кожне ім'я — двері. Зайди в будь-якому порядку.<br />
            Шість кімнат від команди, сьома — тортик.
          </div>

          {/* Progress pills */}
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 36 }}>
            {TEAM.map((m) =>
            <div key={m.id} style={{
              width: 42, height: 4,
              background: completed.includes(m.id) ? m.color : T.paper + '33',
              transition: 'background .3s'
            }} />
            )}
          </div>
        </div>
      </div>

      {/* Door names — bottom strip */}
      <div style={{ maxWidth: 1300, margin: '0 auto', width: '100%', paddingBottom: 20 }}>
        <div className="doors" style={{
          display: 'grid', gap: 'clamp(4px,0.8vw,12px)',
          gridTemplateColumns: 'repeat(6, 1fr)'
        }}>
          {TEAM.map((m, i) => {
            const isDone = completed.includes(m.id);
            return <DoorName key={m.id} m={m} idx={i} isDone={isDone}
            onClick={() => {sounds.click();onEnter(m.id);}} />;
          })}
        </div>

        {/* Finale row */}
        <div style={{ marginTop: 20, textAlign: 'center' }}>
          {unlocked ?
          <button onClick={() => {sounds.chime();onEnter('finale');}} style={{
            background: '#F2CC8F', color: T.ink, border: 'none',
            padding: '22px 56px', cursor: 'pointer',
            fontFamily: T.sans, fontSize: 13, letterSpacing: '0.3em',
            fontWeight: 700, textTransform: 'uppercase',
            boxShadow: `0 10px 40px ${'#F2CC8F'}55`
          }}>✦ Відкрити тортик ✦</button> :

          <div style={{ fontFamily: T.serif, fontStyle: 'italic', color: T.paper + 'aa', fontSize: 15 }}>
              Пройди всі двері, щоб відкрити фінал · {done}/{total}
            </div>
          }
        </div>
      </div>
    </div>

    <style>{`
      @media (max-width: 800px) {
        .doors { grid-template-columns: repeat(2, 1fr) !important; }
      }
      @media (min-width: 801px) and (max-width: 1100px) {
        .doors { grid-template-columns: repeat(3, 1fr) !important; }
      }
    `}</style>
  </div>;
}

function DoorName({ m, idx, isDone, onClick }) {
  const [hover, setHover] = useState(false);
  return <button onClick={onClick}
  onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
  style={{
    position: 'relative', padding: 'clamp(18px,2vw,28px) clamp(12px,1.5vw,20px)',
    minHeight: 160,
    background: hover ? m.color : T.paper + '11',
    border: `1px solid ${hover ? m.color : T.paper + '44'}`,
    backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
    cursor: 'pointer', color: T.paper, textAlign: 'left',
    transition: 'all .35s cubic-bezier(.2,.8,.2,1)',
    transform: hover ? 'translateY(-6px)' : 'none',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
  }}>
    {/* Door-knob indicator */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div style={{
        fontFamily: T.mono, fontSize: 10, letterSpacing: '0.25em',
        color: T.paper + 'aa'
      }}>{String(idx + 1).padStart(2, '0')}</div>
      <div style={{
        width: 10, height: 10, borderRadius: '50%',
        background: isDone ? '#F2CC8F' : T.paper + '55',
        boxShadow: isDone ? '0 0 12px #F2CC8F' : 'none'
      }} />
    </div>
    <div>
      <div style={{
        fontFamily: T.serif, fontSize: 'clamp(30px,3.5vw,44px)', fontStyle: 'italic',
        lineHeight: .95, letterSpacing: '-0.01em',
        color: T.paper
      }}>{m.name}</div>
      <div style={{
        fontFamily: T.serif, fontStyle: 'italic',
        fontSize: 13, color: T.paper + 'cc', marginTop: 6
      }}>{m.role}</div>
    </div>
    <div style={{
      fontFamily: T.mono, fontSize: 10, letterSpacing: '0.2em',
      color: isDone ? '#F2CC8F' : T.paper + '99',
      textTransform: 'uppercase'
    }}>
      {isDone ? '✓ відкрито' : hover ? 'увійти →' : '· двері ·'}
    </div>
  </button>;
}

function Finale({ sounds, onBack }) {
  const [blown, setBlown] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const blow = () => {if (blown) return;setBlown(true);setConfetti(true);sounds.chime();setTimeout(() => setConfetti(false), 7000);};

  return <div style={{ minHeight: '100vh', background: T.paper, padding: 'clamp(24px,5vw,60px)' }}>
    <Confetti active={confetti} />
    <div style={{ maxWidth: 820, margin: '0 auto', textAlign: 'center' }}>
      <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: T.mono, fontSize: 11, letterSpacing: '0.18em', color: T.muted, marginBottom: 40, display: 'block' }}>← Назад</button>
      <Lbl style={{ marginBottom: 16 }}>Крок 07 · Фінал</Lbl>
      <div style={{ fontFamily: T.serif, fontSize: 'clamp(44px,8vw,108px)', lineHeight: .95, color: T.ink, marginBottom: 32, letterSpacing: '-0.02em', wordBreak: 'break-word' }}>
        З Днем<br /><em style={{ color: T.accent, fontStyle: 'italic' }}>народження,</em><br />Настя.
      </div>

      <div onClick={blow} style={{ cursor: blown ? 'default' : 'pointer', display: 'inline-block', marginBottom: 24 }}>
        <svg width="320" height="340" viewBox="0 0 320 340">
          {/* plate */}
          <ellipse cx="160" cy="310" rx="140" ry="12" fill="#00000022" />
          {/* tier 1 */}
          <rect x="40" y="220" width="240" height="80" fill={T.accent} />
          <rect x="40" y="220" width="240" height="8" fill={T.paper} opacity=".5" />
          {/* tier 2 */}
          <rect x="70" y="150" width="180" height="70" fill={T.accent2} />
          <rect x="70" y="150" width="180" height="8" fill={T.paper} opacity=".5" />
          {/* tier 3 */}
          <rect x="105" y="90" width="110" height="60" fill="#E8B4B8" />
          <rect x="105" y="90" width="110" height="8" fill={T.paper} opacity=".5" />
          {/* candle */}
          <rect x="155" y="55" width="10" height="38" fill={T.ink} />
          {!blown && <>
            <ellipse cx="160" cy="44" rx="7" ry="14" fill="#FFB703">
              <animate attributeName="ry" values="14;11;14" dur="0.8s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="160" cy="40" rx="4" ry="8" fill="#FFD166">
              <animate attributeName="ry" values="8;6;8" dur="0.6s" repeatCount="indefinite" />
            </ellipse>
          </>}
          {blown && <text x="160" y="40" textAnchor="middle" fontFamily={T.mono} fontSize="14" fill={T.muted}>· · ·</text>}
          {/* drips */}
          {[...Array(6)].map((_, i) => <circle key={i} cx={60 + i * 40} cy={220} r="4" fill={T.paper} opacity=".4" />)}
          {/* label */}
          <text x="160" y="265" textAnchor="middle" fontFamily={T.serif} fontStyle="italic" fontSize="22" fill={T.paper}>Настя</text>
        </svg>
      </div>

      {!blown ?
      <div style={{ fontFamily: T.serif, fontStyle: 'italic', fontSize: 20, color: T.muted }}>
          Загадай бажання і клікни по тортику →
        </div> :

      <div>
          <div style={{ padding: '36px 28px', background: T.bg, borderTop: `2px solid ${T.accent}`, borderBottom: `2px solid ${T.accent}`, marginBottom: 28 }}>
            <Lbl style={{ marginBottom: 16 }}>Лист від усієї команди</Lbl>
            <div style={{ fontFamily: T.serif, fontStyle: 'italic', fontSize: 'clamp(18px,2vw,22px)', lineHeight: 1.55, color: T.ink, textAlign: 'left' }}>
              Настя, ми зібрали сім кімнат — шість про тебе і одну для тебе. Дякуємо за те, що тримаєш команду серцем, не батогом. За те, що з тобою легко бути собою. Нехай Агата й Емма ростуть у морі любові, нехай агенції розквітають, як твої посмішки, нехай кожен твій день починається з того, що хтось поруч шепче: <em style={{ color: T.accent }}>«добре, що ти є»</em>.
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', marginBottom: 32 }}>
            {TEAM.map((m) =>
          <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: m.color, color: T.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: T.serif, fontStyle: 'italic' }}>{m.initials}</div>
                <span style={{ fontFamily: T.serif, fontStyle: 'italic', fontSize: 14, color: T.ink }}>{m.name}</span>
              </div>
          )}
          </div>
          <Btn onClick={onBack} primary={false}>← У коридор</Btn>
        </div>
      }
    </div>
  </div>;
}

function App() {
  const [screen, setScreen] = useState(() => localStorage.getItem('mm_screen') || 'hallway');
  const [completed, setCompleted] = useState(() => {
    try {return JSON.parse(localStorage.getItem('mm_done') || '[]');} catch {return [];}
  });
  const [bgm, setBgm] = useState(false);
  const sounds = useSounds(true);
  useBGM(bgm);

  useEffect(() => {localStorage.setItem('mm_screen', screen);}, [screen]);
  useEffect(() => {localStorage.setItem('mm_done', JSON.stringify(completed));}, [completed]);

  const finish = (id) => {
    setCompleted((c) => c.includes(id) ? c : [...c, id]);
    setScreen('hallway');
  };
  const back = () => setScreen('hallway');
  const reset = () => {localStorage.removeItem('mm_done');localStorage.removeItem('mm_screen');setCompleted([]);setScreen('hallway');};

  const member = TEAM.find((m) => m.id === screen);
  const stepN = member ? TEAM.findIndex((m) => m.id === member.id) + 1 : 0;

  if (screen === 'hallway') return <Hallway completed={completed} onEnter={setScreen} bgm={bgm} setBgm={setBgm} sounds={sounds} onReset={reset} />;
  if (screen === 'finale') return <Finale sounds={sounds} onBack={back} />;

  const props = { m: member, onDone: finish, sounds, stepN, total: TEAM.length, onBack: back };
  if (member.id === 'olga') return <RoomMargo {...props} />;
  if (member.id === 'oleg') return <RoomOleg {...props} />;
  if (member.id === 'vika') return <RoomVika {...props} />;
  if (member.id === 'margo') return <RoomOlga {...props} />;
  if (member.id === 'marina') return <RoomMarina {...props} />;
  if (member.id === 'lyuba') return <RoomLyuba {...props} />;
  if (member.id === 'nastya') return <RoomNastya {...props} />;
  return null;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);