/* ============================================================
   WHATSAPP_NUMERO: preencher quando o número for confirmado.
   Formato: 55 + DDD + número, só dígitos (ex.: 5527999999999).
   Enquanto estiver vazio, os botões abrem o WhatsApp com a
   mensagem pronta e a pessoa escolhe o contato.
   ============================================================ */
const WHATSAPP_NUMERO = '';

const WHATSAPP_MENSAGEM = 'Oi, vi a página da Pousada Nosso Cantinho e queria consultar disponibilidade. Somos quantas pessoas e pensamos nestas datas. Pode me passar as opções?';

(() => {
  'use strict';
  const d = document, html = d.documentElement;
  const q = s => d.querySelector(s), qa = s => [...d.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  html.classList.add('js');

  /* ===== Links de WhatsApp ===== */
  const num = String(WHATSAPP_NUMERO).replace(/\D/g, '');
  const waHref = (/^\d{10,15}$/.test(num) ? `https://wa.me/${num}` : 'https://wa.me/') + `?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`;
  qa('[data-wa]').forEach(a => { a.href = waHref; a.target = '_blank'; a.rel = 'noopener'; });

  /* ===== Preloader (~1,4 s, uma vez por sessão) ===== */
  const pre = q('#pre');
  if (html.classList.contains('pre-on') && pre) {
    try { sessionStorage.setItem('nc_pre', '1'); } catch (_) {}
    setTimeout(() => {
      pre.classList.add('open');
      html.classList.add('ready');
      setTimeout(() => { pre.remove(); html.classList.remove('pre-on'); }, 900);
    }, 1400);
  } else {
    html.classList.add('ready');
  }

  /* ===== Cabeçalho, menu e paralaxe do topo ===== */
  const h = q('header'), bg = q('.bg'), nav = q('#nav'), bt = q('.burger');
  const sc = () => {
    h.classList.toggle('s', scrollY > 40);
    if (!rm && scrollY < innerHeight) bg.style.transform = `translateY(${scrollY * .16}px)`;
  };
  sc(); addEventListener('scroll', sc, { passive: true });
  const sm = o => { nav.classList.toggle('o', o); bt.setAttribute('aria-expanded', o); };
  bt.onclick = () => sm(!nav.classList.contains('o'));
  qa('nav a').forEach(a => a.addEventListener('click', () => sm(false)));

  /* ===== Revelações suaves ===== */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .18 });
  qa('.rv').forEach(x => io.observe(x));

  /* ===== Cursor customizado (só ponteiro fino) ===== */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const mk = c => { const e = d.createElement('div'); e.className = 'cur ' + c; e.setAttribute('aria-hidden', 'true'); e.appendChild(d.createElement('i')); d.body.appendChild(e); return e; };
    const dot = mk('d'), ring = mk('r');
    let mx = 0, my = 0, rx = 0, ry = 0, on = false, raf = 0;
    const put = () => {
      dot.style.transform = `translate(${mx}px,${my}px)`;
      if (rm) { rx = mx; ry = my; } else { rx += (mx - rx) * .2; ry += (my - ry) * .2; }
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      raf = (!rm && (Math.abs(mx - rx) > .3 || Math.abs(my - ry) > .3)) ? requestAnimationFrame(put) : 0;
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!on) { on = true; rx = mx; ry = my; html.classList.add('cc'); }
      dot.classList.remove('hide'); ring.classList.remove('hide');
      ring.classList.toggle('h', !!(e.target.closest && e.target.closest('a,button,.card,input,select,summary')));
      if (!raf) raf = requestAnimationFrame(put);
    }, { passive: true });
    d.addEventListener('pointerleave', () => { dot.classList.add('hide'); ring.classList.add('hide'); });
  }

  /* ===== Carrossel em leque, loop infinito ===== */
  const st = q('.stage'), cs = qa('.card'), N = cs.length, cnt = q('#cnt');
  let a = 0, drag = 0, hover = 0, vis = 0, last = 0, fsOpen = false;
  const D = [[372, 487, 0, 1], [300, 428, 317, 1], [250, 368, 587, 1], [226, 330, 700, 0]];
  const M = [[252, 360, 0, 1], [206, 306, 176, 1], [164, 244, 292, 1], [130, 200, 350, 0]];
  let T = D, K = 1, SH = 487;
  const metrics = () => {
    const w = innerWidth;
    if (w <= 900) { T = M; K = Math.min(1.5, Math.max(1, w / 420)); SH = Math.round(T[0][1] * K) + 40; }
    else { T = D; K = Math.min(1, w / 1440); SH = Math.round(487 * K) + 60; }
    st.style.height = SH + 'px';
  };
  const wrap = o => ((o + N / 2) % N + N) % N - N / 2, lerp = (x, y, t) => x + (y - x) * t;
  function tb(m) { m = Math.min(m, 3); const l = Math.floor(m), r = Math.min(l + 1, 3), f = m - l; return T[l].map((v, i) => lerp(v, T[r][i], f)); }
  function render(f) {
    cs.forEach((c, i) => {
      const o = wrap(i - f), m = Math.abs(o), s = o < 0 ? -1 : 1, t = tb(m), k = K, pv = c._o;
      if (pv !== undefined && Math.abs(o - pv) > N / 2 + .01) { c.classList.add('nt'); c.offsetWidth; requestAnimationFrame(() => c.classList.remove('nt')); }
      c._o = o;
      c.style.width = t[0] * k + 'px'; c.style.height = t[1] * k + 'px';
      c.style.transform = `translate(calc(-50% + ${s * t[2] * k}px),-50%)`;
      c.style.opacity = t[3]; c.style.zIndex = 20 - Math.round(m * 4);
      const on = m < .5;
      c.classList.toggle('on', on);
      c.querySelector('.ex').tabIndex = on ? 0 : -1;
      c.setAttribute('aria-hidden', m > 2.2 ? 'true' : 'false');
    });
    if (cnt) cnt.textContent = (((Math.round(f) % N) + N) % N + 1) + ' / ' + N;
  }
  const idx = () => ((a % N) + N) % N, go = n => { a = n; last = Date.now(); render(a); };
  metrics(); render(a);
  addEventListener('resize', () => { metrics(); render(a); });
  q('#prev').onclick = () => go(a - 1); q('#next').onclick = () => go(a + 1);
  st.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(a - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(a + 1); }
    if (e.key === 'Enter' && e.target === st) openFS(idx());
  });

  /* arrastar */
  let x0 = null, pid = null, moved = false, sup = false;
  const step = () => T[1][2] * K;
  st.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('.ex')) return; x0 = e.clientX; pid = e.pointerId; moved = false; last = Date.now(); });
  st.addEventListener('pointermove', e => {
    if (x0 === null || e.pointerId !== pid) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 8) { moved = true; drag = 1; st.classList.add('drag'); try { st.setPointerCapture(pid); } catch (_) {} }
    if (moved) render(a - dx / step());
  });
  const end = e => {
    if (x0 === null || e.pointerId !== pid) return;
    const dx = e.clientX - x0; x0 = null;
    if (moved) {
      const f = a - dx / step(); let n = Math.round(f);
      if (n === a && Math.abs(dx) > 30) n = a + (dx < 0 ? 1 : -1);
      st.classList.remove('drag'); drag = 0; sup = true; setTimeout(() => sup = false, 60); go(n);
    }
  };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);

  /* clique: lateral traz para o centro, centro (ou botão) amplia */
  cs.forEach((c, i) => c.addEventListener('click', e => {
    if (sup) return;
    if (e.target.closest('.ex')) { go(a + Math.round(wrap(i - a))); openFS(i); return; }
    const o = Math.round(wrap(i - a));
    o === 0 ? openFS(i) : go(a + o);
  }));

  /* passar o mouse sobre um card lateral o traz para o centro */
  st.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = 1; });
  st.addEventListener('pointerleave', () => { hover = 0; });
  let lk = 0, hp = null, ht = 0;
  st.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || x0 !== null || fsOpen) return;
    const c = e.target.closest('.card');
    if (!c || c.classList.contains('on')) { clearTimeout(ht); hp = null; return; }
    if (hp === c) return;
    hp = c; clearTimeout(ht);
    ht = setTimeout(() => {
      const i = cs.indexOf(c);
      if (hp !== c) return; hp = null;
      if (Date.now() < lk || c.classList.contains('on')) return;
      lk = Date.now() + 800; go(a + Math.round(wrap(i - a)));
    }, 120);
  });
  st.addEventListener('pointerleave', () => { clearTimeout(ht); hp = null; });

  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(st);
  if (!rm) setInterval(() => { if (!vis || hover || drag || fsOpen || d.hidden || Date.now() - last < 5000) return; go(a + 1); }, 5000);

  /* ===== Foto em tela cheia ===== */
  const fs = q('.fs'), big = q('.bigimg'), cap = q('#cap'), panel = q('.panel');
  let cur = 0, lf = null;
  const isCt = i => cs[i].dataset.fit === 'contain';
  const rect = i => { const r = cs[i].querySelector('img').getBoundingClientRect(); return `top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px;border-radius:32px`; };
  const full = i => {
    if (!isCt(i)) return 'top:0;left:0;width:100%;height:100%;border-radius:0';
    /* fotos de baixa resolução: mostradas inteiras e sem ampliar demais */
    const im = cs[i].querySelector('img'), nw = +im.getAttribute('width'), nh = +im.getAttribute('height');
    const s = Math.min(innerWidth * .88 / nw, innerHeight * .64 / nh, 1.8), w = nw * s, hh = nh * s;
    return `top:${Math.max(70, (innerHeight - hh) * .36)}px;left:${(innerWidth - w) / 2}px;width:${w}px;height:${hh}px;border-radius:28px`;
  };
  const showCap = i => { cap.textContent = cs[i].querySelector('img').alt; fs.classList.toggle('ct', isCt(i)); };
  function openFS(i) {
    if (fsOpen) return;
    fsOpen = true; cur = i; lf = d.activeElement;
    const im = cs[i].querySelector('img');
    big.src = im.currentSrc || im.src; big.alt = im.alt;
    big.style.cssText = rect(i);
    fs.hidden = false; fs.classList.remove('in'); d.body.style.overflow = 'hidden';
    showCap(i);
    history.pushState({ fs: 1 }, '');
    const on = () => { fs.classList.add('in'); big.style.cssText = full(i); };
    rm ? on() : requestAnimationFrame(() => requestAnimationFrame(on));
    setTimeout(() => q('.x').focus(), rm ? 0 : 700);
  }
  function doClose() {
    if (!fsOpen) return;
    fsOpen = false; fs.classList.remove('in');
    big.style.cssText = rect(cur);
    const fin = () => { fs.hidden = true; d.body.style.overflow = ''; lf && lf.focus && lf.focus({ preventScroll: true }); };
    rm ? fin() : setTimeout(fin, 720);
  }
  const closeFS = () => { history.state && history.state.fs ? history.back() : doClose(); };
  addEventListener('popstate', () => { if (fsOpen) doClose(); });
  function swap(dl) {
    cur = (cur + dl + N) % N; go(a + dl);
    const im = cs[cur].querySelector('img');
    big.classList.add('sw2');
    setTimeout(() => {
      big.src = im.currentSrc || im.src; big.alt = im.alt;
      big.style.cssText = full(cur);
      big.classList.remove('sw2');
    }, rm ? 0 : 250);
    showCap(cur);
  }
  q('.x').onclick = closeFS; q('.fp').onclick = () => swap(-1); q('.fn').onclick = () => swap(1);
  d.addEventListener('keydown', e => {
    if (!fsOpen) return;
    if (e.key === 'Escape') closeFS();
    else if (e.key === 'ArrowLeft') swap(-1);
    else if (e.key === 'ArrowRight') swap(1);
    else if (e.key === 'Tab') {
      const f = qa('.fs button,.fs a[href]').filter(x => x.offsetParent !== null || getComputedStyle(x).position === 'fixed');
      const i = f.indexOf(d.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
})();
