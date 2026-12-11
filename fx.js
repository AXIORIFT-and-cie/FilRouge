/* FilRouge – effets de mouvement : fil de progression, apparitions au défilement, cartes qui s'impriment,
   inclinaison des cartes, compteurs, carte des régions. Rien ne bouge si l'utilisateur a demandé moins d'animations. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- fil rouge sous l'en-tête : avancement de la lecture ---------- */
const top = $('.top');
let sq = 0;
const onScroll = () => {
  if (sq) return;
  sq = requestAnimationFrame(() => {
    sq = 0;
    const h = root.scrollHeight - innerHeight;
    top.style.setProperty('--sp', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : '0');
    top.classList.toggle('scr', scrollY > 8);
  });
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

if (!calm && 'IntersectionObserver' in window) {
  root.classList.add('fx');

  /* ---------- titre de l'accueil : les mots montent un par un, comme des couches ---------- */
  $$('.hero h1 > span').forEach(sp => {
    let i = 0;
    sp.innerHTML = sp.textContent.split(/(\s+)/).map(w => !w || /^\s+$/.test(w) ? w : `<span class="w" style="--i:${i++}">${esc(w)}</span>`).join('');
  });

  /* ---------- compteurs ---------- */
  const count = el => {
    const m = el.textContent.trim().match(/^(\d+)$/);
    if (!m) return;
    const n = +m[1];
    if (n < 2) return;
    const t0 = performance.now(), dur = 1300;
    let shown = '0';
    el.textContent = shown;
    const f = ts => {
      if (el.textContent !== shown) return; /* le site a réécrit le nombre entre-temps */
      const p = Math.min(1, (ts - t0) / dur), e = 1 - (1 - p) ** 3;
      shown = String(Math.round(n * e));
      el.textContent = shown;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };

  /* ---------- apparitions au défilement ---------- */
  const RV = '.hd,.band>h2,.band>.lead,.split>*,.mapgrid>*,.two>*,.agrid>*,.vgrid>*,.fact,.pc,.lvl,.plan,.panel,.faq,.wl>li,.tl>li,.empty';
  const GRAN = '.pc,.lvl,.plan,.fact,.faq,.panel,.wl>li';
  const SKIP = '.vhead,.hero,.modal,.drawer,.foot';
  let armed = true, armT = 0;
  const arm = (ms = 900) => { armed = true; clearTimeout(armT); armT = setTimeout(() => { armed = false; }, ms); };
  arm(1200);

  const io = new IntersectionObserver(es => {
    let k = 0;
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      el.style.setProperty('--d', (Math.min(k++, 8) * 0.08).toFixed(2) + 's');
      el.classList.add('in');
      if (el.classList.contains('big')) count(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

  const inView = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
  const settle = el => { el.classList.add('ni', 'in'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('ni'))); };

  const tag = () => {
    $$(RV).forEach(el => {
      if (el.dataset.fx) return;
      el.dataset.fx = '1';
      if (el.closest(SKIP) || el.parentElement.closest('.rv')) return;
      if (!el.matches(GRAN) && el.querySelector(GRAN)) return; /* on anime plutôt les cartes à l'intérieur */
      el.classList.add('rv');
      /* un bloc recréé sous les yeux (favori, case cochée…) reste en place au lieu de rejouer son entrée */
      if (!armed && inView(el)) settle(el); else io.observe(el);
    });
    $$('.route,.big').forEach(el => { if (el.dataset.fx) return; el.dataset.fx = '1'; io.observe(el); });
    $$('.tl,.voc tbody,.ck,.steps,.wl').forEach(l => Array.from(l.children).forEach((c, i) => c.style.setProperty('--i', i)));
    $$('.vhead').forEach(v => {
      $$('.crumb,h1,.lead,.search,.steps>li,.row', v).forEach((c, i) => {
        if (c.dataset.vi) return;
        c.dataset.vi = '1';
        c.classList.add('vi');
        c.style.setProperty('--i', Math.min(i, 8));
      });
    });
  };
  tag();

  let mq = 0;
  const mo = new MutationObserver(ms => {
    if (ms.every(m => m.target.classList && m.target.classList.contains('big'))) return;
    if (!mq) mq = requestAnimationFrame(() => { mq = 0; tag(); });
  });
  mo.observe(document.body, { childList: true, subtree: true });

  /* ---------- carte des régions : les hexagones se posent un à un ---------- */
  const hexes = v => { if (!v || v.dataset.view !== 'reseau') return; $$('#hexmap .hx').forEach((h, k) => { h.style.setProperty('--k', k); h.classList.add('hin'); }); };

  /* ---------- changement de page : chaque page rejoue son entrée ---------- */
  const enter = () => {
    arm(1000);
    const v = $('.view:not([hidden])');
    if (!v) return;
    $$('.in', v).forEach(el => { el.classList.remove('in'); io.unobserve(el); io.observe(el); });
    hexes(v);
    onScroll();
  };
  addEventListener('hashchange', enter);
  hexes($('.view:not([hidden])'));

  /* ---------- actions qui méritent une nouvelle entrée, petits rebonds ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest ? e.target.closest('button,a') : null;
    if (!b) return;
    if (b.matches('.lang button,.brand')) {
      arm();
      const m = $('main');
      m.classList.remove('sw'); void m.offsetWidth; m.classList.add('sw');
    }
    if (b.matches('.pills button,.tabs button,[data-act=reset],[data-act=lvlgo],[data-act=restab]')) arm();
    if (b.matches('[data-act=fav]')) {
      const id = b.dataset.id;
      requestAnimationFrame(() => $$('[data-act=fav]').forEach(f => {
        if (f.dataset.id !== id) return;
        f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop');
        setTimeout(() => f.classList.remove('pop'), 500);
      }));
    }
  }, true);
  document.addEventListener('change', e => { if (e.target.closest && e.target.closest('#filters')) arm(); }, true);

  /* ---------- panier : l'icône sursaute quand un article arrive ---------- */
  const cartN = $('#cartN'), cartBtn = $('#cartBtn');
  if (cartN && cartBtn) {
    let lastN = +(cartN.dataset.n || 0);
    const cmo = new MutationObserver(() => {
      const n = +(cartN.dataset.n || 0);
      if (n > lastN) { cartBtn.classList.remove('bump'); void cartBtn.offsetWidth; cartBtn.classList.add('bump'); }
      lastN = n;
    });
    cmo.observe(cartN, { attributes: true, attributeFilter: ['data-n'] });
    cartBtn.addEventListener('animationend', () => cartBtn.classList.remove('bump'));
  }

  /* ---------- confettis (rouges, bleus et quelques hexagones) après un achat ou une inscription ---------- */
  const COLS = ['#ff3b30', '#ff6259', '#ffb199', '#33449a', '#8d98c9', '#ffffff', '#f2b33d'];
  document.addEventListener('filrouge:fete', () => {
    const box = document.createElement('div');
    box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    let h = '';
    for (let i = 0; i < 80; i++) {
      const s = 7 + Math.random() * 8, dx = (Math.random() - 0.5) * 260, r = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540);
      h += `<i class="${i % 6 ? '' : 'h'}" style="left:${(Math.random() * 100).toFixed(1)}%;--s:${s.toFixed(1)}px;--dx:${dx.toFixed(0)}px;--r:${r.toFixed(0)}deg;background:${COLS[i % COLS.length]};animation-delay:${(Math.random() * 0.45).toFixed(2)}s;animation-duration:${(1.7 + Math.random() * 1.1).toFixed(2)}s"></i>`;
    }
    box.innerHTML = h;
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3600);
  });

  /* ---------- cartes projet : légère inclinaison et reflet sous la souris ---------- */
  if (fine) {
    document.addEventListener('pointermove', e => {
      const c = e.target.closest ? e.target.closest('.pc') : null;
      if (!c) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      const c = e.target.closest ? e.target.closest('.pc') : null;
      if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); }
    });
  }
}
}
