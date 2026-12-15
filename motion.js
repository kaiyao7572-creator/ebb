// Scroll reveals, the hero tilt and the live lyrics loop. No libraries.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal sections and stagger their cards.
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      e.target.querySelectorAll('.rise').forEach((el, i) => {
        el.style.transitionDelay = (i * 70) + 'ms';
        el.classList.add('in');
        setTimeout(() => (el.style.transitionDelay = ''), 900 + i * 70);
      });
      io.unobserve(e.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(s => io.observe(s));

  // Hero screenshot: tilted back, flattens as you scroll; follows the pointer a little.
  const shot = document.getElementById('hero-shot');
  if (shot && !reduce) {
    let px = 0, py = 0, raf = 0;
    const draw = () => {
      raf = 0;
      const r = shot.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, 1 - (r.top - innerHeight * 0.25) / (innerHeight * 0.7)));
      const tilt = 22 * (1 - t);
      const scale = 0.92 + 0.08 * t;
      shot.style.transform = `rotateX(${tilt + py * 3}deg) rotateY(${px * 4}deg) scale(${scale})`;
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; ask(); }, { passive: true });
    draw();
  } else if (shot) shot.style.transform = 'none';

  // Live lyrics: one line every 1.8 s, the track glides to centre it.
  const track = document.getElementById('ld-track');
  if (track) {
    const lines = [...track.children];
    let i = 0;
    const step = () => {
      lines.forEach((l, j) => l.classList.toggle('on', j === i));
      track.style.transform = `translateY(${-i * 60}px)`;
      i = (i + 1) % 6;
    };
    step();
    if (!reduce) setInterval(step, 1800);
  }
})();

// ---------- big motion ----------
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // Headline words fly in one by one.
  document.querySelectorAll('.split').forEach(h => {
    let n = 0;
    const wrap = node => {
      for (const c of [...node.childNodes]) {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span');
            s.className = 'w'; s.textContent = part; s.style.animationDelay = (n++ * 0.09) + 's' + (c.parentNode.classList.contains('glow') ? ', 0s' : '');
            frag.append(s);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') wrap(c);
      }
    };
    wrap(h);
  });

  // Scroll progress bar.
  const bar = document.getElementById('progress');
  const prog = () => { const max = document.documentElement.scrollHeight - innerHeight; bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%'; };
  addEventListener('scroll', prog, { passive: true }); prog();

  // Cursor spotlight on cards.
  document.querySelectorAll('.features article, .card').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  // Theme tabs recolour the whole page.
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
    root.style.setProperty('--sun', b.dataset.sun);
    root.style.setProperty('--sun2', b.dataset.sun2);
    root.style.setProperty('--bg', b.dataset.bg);
    root.style.setProperty('--bg2', b.dataset.bg2);
  }));

  // Sky: twinkling stars plus a glowing sound wave that follows the music of the cursor.
  const cv = document.getElementById('sky');
  if (!cv || reduce) return;
  const ctx = cv.getContext('2d');
  let W, H, dpr, stars = [], mx = 0.5, energy = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.75, r: Math.random() * 1.3 + 0.2, p: Math.random() * 6.28, s: Math.random() * 0.02 + 0.005 }));
  };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX / W; energy = Math.min(1, energy + 0.08); }, { passive: true });
  const css = v => getComputedStyle(root).getPropertyValue(v).trim();
  let t = 0;
  const frame = () => {
    t += 1; energy *= 0.985;
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.p += s.s;
      ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.p));
      ctx.fillStyle = '#f4eadb';
      ctx.beginPath(); ctx.arc(s.x, s.y - scrollY * 0.05 % H, s.r, 0, 6.283); ctx.fill();
    }
    // Only draw the wave while the hero is near the top.
    const fade = Math.max(0, 1 - scrollY / (H * 0.9));
    if (fade > 0) {
      const sun = css('--sun') || '#ee7f57', sun2 = css('--sun2') || '#f2a65a';
      for (let k = 0; k < 3; k++) {
        const g = ctx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, 'transparent'); g.addColorStop(0.5, k === 1 ? sun2 : sun); g.addColorStop(1, 'transparent');
        ctx.strokeStyle = g; ctx.lineWidth = 2 - k * 0.5; ctx.globalAlpha = (0.55 - k * 0.15) * fade;
        ctx.shadowColor = sun; ctx.shadowBlur = 18;
        ctx.beginPath();
        const base = H * 0.78 + k * 14;
        for (let x = 0; x <= W; x += 6) {
          const d = Math.exp(-Math.pow((x / W - mx) * 3.2, 2));
          const amp = (16 + 46 * energy) * (0.35 + d);
          const y = base + Math.sin(x * 0.012 + t * 0.035 + k) * amp * 0.6 + Math.sin(x * 0.031 - t * 0.05 + k * 2) * amp * 0.4;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  };
  frame();
})();

// Mark the visitor's OS card.
(() => {
  const ua = navigator.userAgent;
  const os = /Windows/i.test(ua) ? 'win' : /Linux|X11/i.test(ua) && !/Android/i.test(ua) ? 'linux' : 'mac';
  document.querySelectorAll('.dl-card').forEach(c => c.classList.toggle('on', c.dataset.os === os));
})();

// ---------- startup-grade motion ----------
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Count-up numbers when the stats strip appears.
  const counters = document.querySelectorAll('.count');
  const runCount = el => {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0);
    if (reduce || to === 0) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1600;
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (to * e).toFixed(dec);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } }), { threshold: 0.6 });
  counters.forEach(c => cio.observe(c));

  // Pinned tour: the step nearest the middle of the screen picks the image.
  const steps = [...document.querySelectorAll('.step')];
  const imgs = [...document.querySelectorAll('.stack img')];
  const dots = [...document.querySelectorAll('.dots i')];
  // Load every tour image up front so swaps never flash empty.
  imgs.forEach(i => { i.loading = 'eager'; });
  let cur = -1;
  const pick = () => {
    const mid = innerHeight / 2;
    let best = 0, bd = Infinity;
    steps.forEach((s, i) => { const r = s.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
    if (best === cur) return;
    cur = best;
    steps.forEach((s, i) => s.classList.toggle('on', i === best));
    imgs.forEach((s, i) => s.classList.toggle('on', i === best));
    dots.forEach((s, i) => s.classList.toggle('on', i === best));
  };
  if (steps.length) { addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick(); }
  dots.forEach((d, i) => d.addEventListener('click', () => steps[i].scrollIntoView({ behavior: 'smooth', block: 'center' })));

  if (reduce || matchMedia('(hover: none)').matches) return;

  // 3D tilt on feature cards and download cards.
  document.querySelectorAll('.features article, .dl-card').forEach(el => {
    el.classList.add('tilt');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(800px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  // Magnetic buttons.
  document.querySelectorAll('.dl-btn:not(.off), .nav .pill').forEach(el => {
    el.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
})();

// The Linux card's ".tar.gz" link sits inside the card link: open it on its own.
document.querySelectorAll('.alt[data-href]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); location.href = a.dataset.href; }));
