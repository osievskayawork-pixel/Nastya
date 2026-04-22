// Core: theme, sounds, confetti, team data
const { useState, useEffect, useRef, useMemo, useCallback } = React;

const TEAM = [
  { id: 'margo',  name: 'Марго',  initials: 'М',  color: '#6B2737',
    role: 'Племінниця, колега',
    voice: 'family',
    letter: `Ти вмієш тримати на собі багато — відповідальність, людей, справи — і при цьому залишатися живою, щирою і теплою. У тобі поєднується те, що рідко зустрічається разом: стійкість і м'якість, вимогливість і турбота.

Ти не з тих, хто просто говорить про мрії — ти їх тихо і впевнено втілюєш у життя. І саме це викликає найбільшу повагу.`,
  },
  { id: 'olga',   name: 'Ольга',  initials: 'О',  color: '#C9A8A0',
    role: 'Тітка, натхненниця',
    voice: 'family',
    letter: `Настю, ти дуже жива й справжня — у тобі є і сила, і ніжність, і впевненість. Поруч із тобою легко і хочеться рухатися вперед.

Ти не просто робиш свою справу — ти надихаєш і показуєш, що можна бути собою й водночас досягати більшого.

Нехай у твоєму житті буде ще більше радості, тепла, своїх людей і моментів, які наповнюють ❤️`,
  },
  { id: 'oleg',   name: 'Олег',   initials: 'О',  color: '#3D4A3D',
    role: 'Команда',
    voice: 'warm',
    letter: `Настю, у тобі є рідкісне поєднання сили та ніжності. Поруч із тобою відчувається спокій і впевненість, ніби все стає на свої місця. Ти надихаєш не словами, а своєю присутністю — щирою, глибокою, справжньою.

Бажаю тобі жити в своєму темпі, довіряти собі у кожному рішенні й знаходити радість у дрібницях, які роблять дні теплішими. Нехай поруч будуть ті, з ким легко мовчати і щиро сміятися. І нехай у твоєму житті завжди буде місце для світла, любові та нових відчуттів.`,
  },
  { id: 'vika',   name: 'Віка',   initials: 'В',  color: '#D4A373',
    role: 'Команда',
    voice: 'adoration',
    letter: `Настя, у тобі поєднується стільки сили й легкості, що це справді захоплює. Ти встигаєш бути і турботливою мамою, і впевненою в своїй справі людиною, і при цьому залишаєшся собою — щирою та живою.

Ти надихаєш не словами, а тим, як живеш. Поруч із тобою хочеться рости й вірити, що все можливо.

Ван лав 🩷`,
  },
  { id: 'marina', name: 'Маріна', initials: 'М',  color: '#8B7355',
    role: 'Команда',
    voice: 'warm',
    letter: `Настя, у тебе є рідкісний талант — відчувати людей і створювати навколо себе щось більше, ніж просто роботу. З тобою хочеться бути, рости і робити круті речі.

Нехай життя відповідає тобі тим самим — можливостями, теплом і правильними людьми поруч.

З Днем народження 🤍`,
  },
  { id: 'lyuba',  name: 'Люба',   initials: 'Л',  color: '#E8B4B8',
    role: 'Команда',
    voice: 'tender',
    letter: `Настя, з Днем народження! Ти — про баланс, коли все встигається: і любов, і справа, і життя для себе.

Нехай у твоєму світі завжди буде достатньо тепла для дітей, сил для ідей і часу для себе. І щоб поруч були люди, з якими легко і по-справжньому.

Обіймаю 🤍`,
  },
  { id: 'nastya', name: 'Настя',  initials: 'Н',  color: '#6B2737',
    role: 'Твоя кімната',
    voice: 'self',
    letter: `Ця кімната — твоя. Без завдань, без квестів. Тут тільки ти наодинці з собою — тою, якою ти була, є і будеш. Послухай себе.`,
  },
];

// Sound engine
const useSounds = (enabled) => {
  const ctxRef = useRef(null);
  const getCtx = () => {
    if (!ctxRef.current) {
      try { ctxRef.current = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ return null; }
    }
    return ctxRef.current;
  };
  const tone = (f, d=0.12, type='sine', v=0.06) => {
    if (!enabled) return;
    const ctx = getCtx(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + d);
  };
  return {
    click: () => tone(700, 0.04, 'sine', 0.03),
    soft: () => tone(523, 0.15, 'sine', 0.04),
    chime: () => { tone(523,0.2); setTimeout(()=>tone(659,0.2),120); setTimeout(()=>tone(784,0.25),250); setTimeout(()=>tone(1047,0.45),380); },
    success: () => { tone(660,0.1); setTimeout(()=>tone(880,0.15),80); setTimeout(()=>tone(1100,0.22),180); },
    wrong: () => tone(180, 0.2, 'sawtooth', 0.05),
    open: () => tone(440, 0.35, 'sine', 0.05),
  };
};

const useBGM = (on) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!on) {
      if (ref.current) { try { ref.current.stop(); } catch(e){} ref.current = null; }
      return;
    }
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const master = ctx.createGain(); master.gain.value = 0.035; master.connect(ctx.destination);
      const notes = [196, 294, 392, 587];
      const oscs = notes.map((f, i) => {
        const o = ctx.createOscillator(); o.type='sine'; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = 0.4;
        const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08 + i*0.05;
        const lfoG = ctx.createGain(); lfoG.gain.value = 0.25;
        lfo.connect(lfoG); lfoG.connect(g.gain);
        o.connect(g); g.connect(master);
        o.start(); lfo.start();
        return { o, lfo };
      });
      ref.current = { stop: () => oscs.forEach(({o,lfo}) => { try{o.stop();lfo.stop();}catch(e){} }) };
    } catch(e){}
    return () => { if (ref.current) { try { ref.current.stop(); } catch(e){} ref.current = null; } };
  }, [on]);
};

function Confetti({ active }) {
  const cRef = useRef(null);
  useEffect(() => {
    if (!active) return;
    const c = cRef.current; if (!c) return;
    const ctx = c.getContext('2d');
    const rs = () => { c.width = innerWidth; c.height = innerHeight; };
    rs(); addEventListener('resize', rs);
    const colors = ['#E8B4B8','#C9A8A0','#D4A373','#6B2737','#F2E8CF','#FFD166'];
    const parts = Array.from({length: 200}, () => ({
      x: Math.random()*c.width, y: -Math.random()*400-20,
      vx: (Math.random()-0.5)*3, vy: 2+Math.random()*4,
      s: 5+Math.random()*9, rot: Math.random()*Math.PI,
      vr: (Math.random()-0.5)*0.2,
      col: colors[Math.floor(Math.random()*colors.length)],
      shape: Math.random()>0.6?'rect':'circle',
    }));
    let raf;
    const tick = () => {
      ctx.clearRect(0,0,c.width,c.height);
      parts.forEach(p => {
        p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr; p.vy+=0.03;
        if (p.y > c.height+50) { p.y = -20; p.x = Math.random()*c.width; p.vy = 2+Math.random()*4; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col;
        if (p.shape === 'rect') ctx.fillRect(-p.s/2, -p.s/2, p.s, p.s*0.5);
        else { ctx.beginPath(); ctx.arc(0,0,p.s/2,0,Math.PI*2); ctx.fill(); }
        ctx.restore();
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', rs); };
  }, [active]);
  if (!active) return null;
  return <canvas ref={cRef} style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:200 }}/>;
}

// Theme
const T = {
  bg: '#F4EFE6',
  paper: '#FFFDF8',
  ink: '#1F1811',
  accent: '#6B2737',
  accent2: '#D4A373',
  muted: '#8A7F72',
  serif: "'Fraunces', 'Playfair Display', Georgia, serif",
  sans:  "'Inter', -apple-system, system-ui, sans-serif",
  mono:  "'JetBrains Mono', ui-monospace, monospace",
};

Object.assign(window, { TEAM, useSounds, useBGM, Confetti, T });
