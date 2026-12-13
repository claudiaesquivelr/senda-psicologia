{
  const d = document, root = d.documentElement;
  root.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header: fondo al hacer scroll + barra móvil
  const top = d.querySelector('.top'), mbar = d.querySelector('.mbar');
  const onScroll = () => {
    const y = scrollY;
    top && top.classList.toggle('solid', y > 12);
    mbar && mbar.classList.toggle('show', y > 520 && (innerHeight + y) < d.body.scrollHeight - 260);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Desplegable de terapias (teclado / táctil)
  d.querySelectorAll('.dd>button').forEach(b => {
    b.addEventListener('click', () => {
      const dd = b.parentElement, open = !dd.classList.contains('open');
      dd.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open);
    });
  });
  d.addEventListener('click', e => {
    d.querySelectorAll('.dd.open').forEach(dd => { if (!dd.contains(e.target)) { dd.classList.remove('open'); dd.querySelector('button').setAttribute('aria-expanded', false); } });
  });

  // Menú móvil
  const mnav = d.querySelector('.mnav'), burger = d.querySelector('.burger');
  const setMenu = open => {
    if (!mnav) return;
    mnav.classList.toggle('open', open);
    mnav.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-expanded', open);
    d.body.style.overflow = open ? 'hidden' : '';
    if (open) mnav.querySelector('.mclose').focus(); else burger.focus();
  };
  burger && burger.addEventListener('click', () => setMenu(true));
  mnav && mnav.querySelector('.mclose').addEventListener('click', () => setMenu(false));
  mnav && mnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  mnav && mnav.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Titulares palabra a palabra
  if (!reduce) d.querySelectorAll('h1.rv, h2.rv, blockquote.rv').forEach(h => {
    let i = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = d.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.append(' '); return; }
          const w = d.createElement('span'), inr = d.createElement('span');
          w.className = 'w'; inr.textContent = t; inr.style.setProperty('--i', i++); w.append(inr); f.append(w);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(h); h.classList.add('split');
  });

  // Aparición al hacer scroll
  const rvs = d.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) rvs.forEach(el => el.classList.add('in'));
  else {
    const revealObs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    rvs.forEach(el => revealObs.observe(el));
  }

  // La "senda": el camino se dibuja con el scroll
  const paths = [...d.querySelectorAll('svg [data-draw]')];
  const prep = paths.map(p => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = reduce ? 0 : L; return L; });
  if (!reduce && paths.length) {
    const draw = () => paths.forEach((p, i) => {
      const r = p.ownerSVGElement.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .55 + r.height * .5)));
      p.style.strokeDashoffset = prep[i] * (1 - t);
    });
    addEventListener('scroll', draw, { passive: true });
    addEventListener('resize', draw);
    draw();
  }

  // Formulario de cita
  const form = d.getElementById('cita');
  if (form) {
    const ok = d.getElementById('cita-ok'), err = d.getElementById('cita-err');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      err.hidden = true;
      if (!form.reportValidity()) return;
      const btn = form.querySelector('[type=submit]');
      btn.disabled = true;
      try {
        // Netlify Forms: POST codificado a la propia web
        const body = new URLSearchParams(new FormData(form)).toString();
        if (/github\.io$|^localhost$|^127\./.test(location.hostname) || location.protocol === 'file:') {
          // Demostración: en GitHub Pages no hay servidor que reciba el formulario
          await new Promise(r => setTimeout(r, 700));
          form.hidden = true; ok.hidden = false; ok.focus(); return;
        }
        const res = await fetch(form.getAttribute('action') || '/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
        if (!res.ok) throw new Error(res.status);
        form.hidden = true; ok.hidden = false; ok.focus();
      } catch (_) {
        err.textContent = 'No hemos podido enviar la solicitud. Inténtalo de nuevo o llámanos.';
        err.hidden = false;
      } finally { btn.disabled = false; }
    });
  }

  // Año del pie
  d.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  // Barra de progreso de lectura
  const prog = d.createElement('div'); prog.className = 'prog'; prog.setAttribute('aria-hidden', 'true'); d.body.append(prog);
  const onProg = () => { const m = d.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`; };
  addEventListener('scroll', onProg, { passive: true }); onProg();

  // Botones magnéticos y brillo de tarjetas (solo con ratón)
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    d.querySelectorAll('.btn').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      b.addEventListener('pointerleave', () => b.style.transform = '');
    });
    d.querySelectorAll('.card,.price,.pp,.tst').forEach(c => {
      c.classList.add('glow');
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }, { passive: true });
    });
  }

  // Contadores
  const fmt = (v, dec) => v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });
  const counts = d.querySelectorAll('[data-count]');
  const setC = (el, v) => el.textContent = (el.dataset.prefix || '') + fmt(v, +el.dataset.dec || 0) + (el.dataset.suffix || '');
  if (reduce || !('IntersectionObserver' in window)) counts.forEach(el => setC(el, +el.dataset.count));
  else {
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1600;
      const step = t => { const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4); setC(el, end * ease); if (k < 1) requestAnimationFrame(step); else setC(el, end); };
      requestAnimationFrame(step);
    }), { threshold: .4 });
    counts.forEach(el => { setC(el, 0); co.observe(el); });
  }

  // Estado «abierto ahora» según el horario (L-V, 9:00-21:00, hora de Madrid)
  d.querySelectorAll('[data-open]').forEach(el => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const open = !['Sat', 'Sun'].includes(p.weekday) && +p.hour >= 9 && +p.hour < 21;
    el.classList.toggle('closed', !open);
    el.querySelector('span').textContent = open ? 'Abierto ahora · hasta las 21:00 h' : 'Cerrado ahora · abrimos a las 9:00 h';
  });

  // Carrusel de testimonios
  d.querySelectorAll('[data-car]').forEach(car => {
    const tr = car.querySelector('.tsts');
    car.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => tr.scrollBy({ left: +b.dataset.dir * Math.min(tr.clientWidth * .85, 460), behavior: reduce ? 'auto' : 'smooth' })));
  });
}
