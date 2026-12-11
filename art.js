/* FilRouge – illustrations du site, tout en SVG.
   Vignettes des projets : chaque objet est une pièce imprimée en 3D (relief, couches d'impression visibles),
   posée sur un socle hexagonal aux couleurs de la marque. Boutique : produits et services. Médaille de certification. */
window.FR_ART = (() => {
  const f = n => Math.round(n * 10) / 10;
  const P2 = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
  const pg = (a, fill, x = '') => `<polygon points="${P2(a)}" fill="${fill}"${x}/>`;
  const hp = a => 'M' + a.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
  const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
  const ell = (cx, cy, rx, ry) => `M${f(cx - rx)} ${f(cy)}a${rx} ${ry} 0 1 0 ${f(2 * rx)} 0a${rx} ${ry} 0 1 0 ${f(-2 * rx)} 0Z`;
  const hexA = (cx, cy, R, sy = 1, a0 = 0) => [0, 1, 2, 3, 4, 5].map(i => { const a = (a0 + 60 * i) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a) * sy]; });
  const star = (cx, cy, r) => `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;
  const THREAD = '<path d="M17 22h27a5 5 0 0 1 0 10H21a5 5 0 0 0 0 10h27" fill="none" stroke="#ff3b30" stroke-width="5.5" stroke-linecap="round"/><circle cx="48" cy="42" r="3" fill="#fff"/>';

  /* ---------- relief : la silhouette est empilée vers le fond, comme une pièce sortie de l'imprimante ---------- */
  const T = {
    r: { face: 'url(#aR)', side: '#951812', back: '#6a0e0a', rim: '#ffb3ab' },
    l: { face: 'url(#aRl)', side: '#b3231c', back: '#861510', rim: '#ffd6d1' },
    b: { face: 'url(#aB)', side: '#142057', back: '#0a1136', rim: '#9fb0f2' },
    m: { face: 'url(#aM)', side: '#97a2c9', back: '#6c78a5', rim: '#ffffff' }
  };
  const ext = (d, tone = 'r', n = 6, o = {}) => {
    const c = T[tone], fr = o.rule || 'evenodd', R = o.rot ? ` rotate(${o.rot.join(' ')})` : '', g = R ? ` transform="${R.trim()}"` : '';
    let s = '';
    for (let k = n; k >= 1; k--) s += `<path d="${d}" fill-rule="${fr}" fill="${k === n ? c.back : c.side}" transform="translate(${f(k * .5)} ${f(-k * .6)})${R}"/>`;
    s += o.under || '';
    s += `<path d="${d}" fill-rule="${fr}" fill="${c.face}" stroke="${c.rim}" stroke-opacity=".55" stroke-width=".7" stroke-linejoin="round"${g}/>`;
    if (o.lines !== false) s += `<path d="${d}" fill-rule="${fr}" fill="url(#aL)"${g}/>`;
    return s;
  };
  const extS = (d, tone = 'r', n = 4, w = 4) => {
    const c = T[tone], a = `fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
    let s = '';
    for (let k = n; k >= 1; k--) s += `<path d="${d}" ${a} stroke="${k === n ? c.back : c.side}" transform="translate(${f(k * .5)} ${f(-k * .6)})"/>`;
    return s + `<path d="${d}" ${a} stroke="${c.face}"/><path d="${d}" ${a} stroke="url(#aL)"/>`;
  };
  const gear = (cx, cy, ro, ri, n, r0 = 0) => {
    let d = ''; const p = Math.PI * 2 / n;
    for (let i = 0; i < n; i++) {
      const a = r0 + i * p;
      [[ri, a], [ro, a + .14 * p], [ro, a + .46 * p], [ri, a + .6 * p]].forEach(([r, b], j) => { d += (i || j ? 'L' : 'M') + f(cx + r * Math.cos(b)) + ' ' + f(cy + r * Math.sin(b)); });
    }
    return d + 'Z';
  };
  const wrench = (cx, cy, len) => `<path d="M${f(cx - 4.8)} ${f(cy - 8.8)}V${cy - 1}H${f(cx + 4.8)}V${f(cy - 8.8)}A10 10 0 1 1 ${f(cx - 4.8)} ${f(cy - 8.8)}Z" fill="url(#aM)" stroke="#a5b0d6"/><path d="${rr(cx - 4, cy + 6, 8, len, 4)}" fill="url(#aM)" stroke="#a5b0d6"/>`;

  /* ---------- socle hexagonal (plateau d'impression) ---------- */
  const ped = () => {
    const h = hexA(60, 98, 46, .34), t = 5, dn = p => [p[0], p[1] + t], up = p => [p[0], p[1] + 2.6];
    return `<polygon class="p3" points="${P2([h[0], h[1], dn(h[1]), dn(h[0])])}"/><polygon class="p2" points="${P2([h[1], h[2], dn(h[2]), dn(h[1])])}"/><polygon class="p4" points="${P2([h[2], h[3], dn(h[3]), dn(h[2])])}"/>` +
      `<polyline points="${P2([up(h[0]), up(h[1]), up(h[2]), up(h[3])])}" fill="none" stroke="#e3322b" stroke-width="1.1"/>` +
      `<polygon class="p1" points="${P2(h)}"/><polygon class="p5" points="${P2(hexA(60, 98, 38, .34))}"/>`;
  };

  /* ---------- objets des projets ---------- */
  const A = {
    keyring: () => {
      const R = [-14, 62, 66];
      return `<circle cx="35" cy="47.6" r="20" fill="none" stroke="#6c78a5" stroke-width="4.4"/><circle cx="34" cy="46.6" r="20" fill="none" stroke="url(#aM)" stroke-width="3.4"/>` +
        ext(`${rr(36, 46, 54, 40, 12)} ${circ(48, 58, 5.4)}`, 'r', 6, { rot: R }) +
        `<g transform="rotate(-14 62 66) translate(51 51) scale(.56)"><g transform="translate(.9 .9)" opacity=".55"><path d="M17 22h27a5 5 0 0 1 0 10H21a5 5 0 0 0 0 10h27" fill="none" stroke="#6a0e0a" stroke-width="5.5" stroke-linecap="round"/></g><path d="M17 22h27a5 5 0 0 1 0 10H21a5 5 0 0 0 0 10h27" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/></g>`;
    },
    stand: () => ext(rr(24, 40, 72, 48, 7)) +
      ext(rr(39, 13, 42, 75, 7), 'b', 3) +
      `<path d="${rr(42.5, 18, 35, 63, 4)}" fill="url(#aS)"/><circle cx="60" cy="15.6" r="1.1" fill="#9fb0f2"/>` +
      `<rect x="46" y="23" width="28" height="4" rx="2" fill="#fff" opacity=".55"/><polygon points="${P2(hexA(60, 45, 10, 1, -90))}" fill="#e3322b"/><path d="M55.5 42.5h7.5a2 2 0 0 1 0 4h-5.5a2 2 0 0 0 0 4h7" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>` +
      `<rect x="46" y="61" width="28" height="3" rx="1.5" fill="#fff" opacity=".55"/><rect x="50" y="67" width="20" height="3" rx="1.5" fill="#fff" opacity=".4"/>` +
      ext(rr(20, 80, 80, 15, 5)),
    gear: () => {
      const holes = [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return circ(48 + 15.5 * Math.cos(a), 63 + 15.5 * Math.sin(a), 4.6); }).join(' ');
      return ext(`${gear(83.5, 35.5, 19, 14, 8, .25)} ${circ(83.5, 35.5, 4.6)}`, 'b', 5) +
        ext(`${gear(48, 63, 31, 25, 13, .1)} ${circ(48, 63, 6.5)} ${holes}`, 'r', 6) +
        `<circle cx="83.5" cy="35.5" r="2" fill="#0a1136"/><circle cx="48" cy="63" r="3" fill="#6a0e0a"/>`;
    },
    bridge: () => ext(rr(16, 72, 14, 25, 2), 'b', 5) + ext(rr(90, 72, 14, 25, 2), 'b', 5) +
      extS('M16 68 27 45 38 68 49 45 60 68 71 45 82 68 93 45 104 68M27 45H93', 'r', 4, 4.4) +
      ext(rr(10, 66, 100, 8, 2), 'r', 6) +
      `<path d="M14 92q4 -3 8 0t8 0M90 92q4 -3 8 0t8 0" fill="none" stroke="#9fb0f2" stroke-width="1.2" stroke-linecap="round"/>`,
    rocket: () => ext('M44 62 30 82V95L44 87Z', 'm', 4) + ext('M76 62 90 82V95L76 87Z', 'm', 4) +
      ext(`M60 9C71 17 76.5 31 76.5 48V80L72.5 88H47.5L43.5 80V48C43.5 31 49 17 60 9Z ${circ(60, 45, 8)}`, 'r', 6) +
      `<path d="M50.5 17.5Q60 13 69.5 17.5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>` +
      `<rect x="43.5" y="72" width="33" height="5" fill="url(#aB)"/>` +
      `<circle cx="60" cy="45" r="8" fill="url(#aM)"/><circle cx="60" cy="45" r="5.4" fill="url(#aS)"/><ellipse cx="58" cy="43" rx="1.8" ry="1.2" fill="#fff" opacity=".8"/>` +
      `<path d="M50 88H70L67 96H53Z" fill="#1b2a6b"/>` + ext(rr(57.5, 70, 5, 26, 2.5), 'm', 2),
    hand: () => {
      const F = [[37.5, 25, 34], [49.5, 16, 43], [61.5, 19, 40], [73.5, 31, 28]];
      const d = rr(35, 55, 50, 36, 10) + F.map(([x, y, h]) => rr(x, y, 9.5, h + 6, 4.75)).join('');
      const joints = F.map(([x, y, h]) => [y + h * .36, y + h * .68].map(j => `<path d="M${x + 1} ${f(j)}h7.5" stroke="#6a0e0a" stroke-width="1.3" opacity=".7"/><circle cx="${x + 4.75}" cy="${f(j)}" r="2.1" fill="url(#aB)"/>`).join('')).join('');
      return ext(rr(16, 63, 30, 10, 5), 'r', 6, { rot: [40, 41, 68] }) + `<circle cx="30.4" cy="59.4" r="2.1" fill="url(#aB)"/>` +
        ext(d, 'r', 6, { rule: 'nonzero' }) + joints +
        `<polygon points="${P2(hexA(60, 72, 8, 1, -90))}" fill="url(#aB)"/><circle cx="60" cy="72" r="2.6" fill="#9fb0f2"/>` +
        ext(rr(42, 88, 36, 10, 3), 'b', 4);
    },
    arch: () => {
      let d = 'M14 66H106V96H14ZM14 44H106V66H14ZM14 34H106V44H14Z';
      for (let i = 0; i < 4; i++) { const x = 14 + 4.8 + i * 21.8; d += `M${f(x)} 96V80A8.5 8.5 0 0 1 ${f(x + 17)} 80V96Z`; }
      for (let i = 0; i < 6; i++) { const x = 14 + 3.71 + i * 14.71; d += `M${f(x)} 66V57A5.5 5.5 0 0 1 ${f(x + 11)} 57V66Z`; }
      for (let i = 0; i < 10; i++) { const x = 14 + 2.9 + i * 8.9; d += `M${f(x)} 44V40A3 3 0 0 1 ${f(x + 6)} 40V44Z`; }
      return ext(d, 'r', 7) + `<path d="M14 66H106M14 44H106" stroke="#6a0e0a" stroke-width="1.2" opacity=".55"/>`;
    },
    poly: () => {
      const cx = 64, cy = 44, R = 26, O = hexA(cx, cy, R, 1, -90), I = hexA(cx, cy, R * .5, 1, -90).filter((_, i) => i % 2 === 0);
      const faces = [[I[0], I[1], I[2]], [O[5], O[0], I[0]], [O[0], O[1], I[0]], [I[0], O[1], I[1]], [O[1], O[2], I[1]], [I[1], O[2], O[3]], [I[1], O[3], I[2]], [O[3], O[4], I[2]], [O[4], O[5], I[2]], [I[2], O[5], I[0]]];
      const tones = ['#ffb3ab', '#ff8a7f', '#f2544b', '#e3322b', '#c4221c', '#951812'];
      const ico = faces.map(t => {
        const gx = (t[0][0] + t[1][0] + t[2][0]) / 3 - cx, gy = (t[0][1] + t[1][1] + t[2][1]) / 3 - cy;
        const v = (-gx * .55 - gy * .85) / R, k = Math.max(0, Math.min(5, Math.round(2.6 - v * 4.2)));
        return pg(t, tones[k], ' stroke="#ffd6d1" stroke-opacity=".45" stroke-width=".6" stroke-linejoin="round"');
      }).join('') + `<polygon points="${P2(O)}" fill="url(#aL)"/>`;
      const Ic = (x, y, z, ox, oy) => [ox + (x - y) * .866, oy + (x + y) * .5 - z];
      const a = 22, C = (x, y, z) => Ic(x, y, z, 36, 75);
      const cube = pg([C(0, a, 0), C(a, a, 0), C(a, a, a), C(0, a, a)], '#33449a') + pg([C(a, 0, 0), C(a, a, 0), C(a, a, a), C(a, 0, a)], '#1b2a6b') + pg([C(0, 0, a), C(a, 0, a), C(a, a, a), C(0, a, a)], '#6d82dc') +
        `<polygon points="${P2([C(0, a, 0), C(a, a, 0), C(a, a, a), C(0, a, a)])}" fill="url(#aL)"/><polygon points="${P2([C(a, 0, 0), C(a, a, 0), C(a, a, a), C(a, 0, a)])}" fill="url(#aL)"/>`;
      const b = 24, Pq = (x, y, z) => Ic(x, y, z, 86, 73), ap = Pq(b / 2, b / 2, 30);
      const pyr = pg([Pq(0, b, 0), Pq(b, b, 0), ap], '#f4f6fd') + pg([Pq(b, 0, 0), Pq(b, b, 0), ap], '#b5bfe2') +
        `<polygon points="${P2([Pq(0, b, 0), Pq(b, b, 0), ap])}" fill="url(#aL2)"/><polygon points="${P2([Pq(b, 0, 0), Pq(b, b, 0), ap])}" fill="url(#aL2)"/>`;
      return ico + cube + pyr;
    },
    cell: () => {
      const blob = 'M22 62C20 40 40 24 62 24C86 24 100 40 98 62C96 84 80 96 58 96C36 96 24 84 22 62Z';
      return ext(blob, 'l', 5) +
        `<path d="${blob}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" transform="translate(6 6) scale(.9)"/>` +
        `<path d="M50 40q6 -8 16 -8M84 66q-2 10 -12 14M46 80q-8 -2 -12 -10" fill="none" stroke="#ffd6d1" stroke-width="1.3" stroke-linecap="round"/>` +
        ext(circ(69, 51, 14), 'b', 3) + `<circle cx="72" cy="48" r="4.6" fill="#0a1136"/><circle cx="63" cy="55" r="1.4" fill="#9fb0f2"/><circle cx="74" cy="58" r="1.2" fill="#9fb0f2"/><circle cx="64" cy="45" r="1" fill="#9fb0f2"/>` +
        `<g transform="rotate(18 41 71)"><path d="${rr(30, 66, 22, 10, 5)}" fill="#9e1a15"/><path d="M33 71q2.5 -3.4 5 0t5 0 5 0" fill="none" stroke="#ffb3ab" stroke-width="1.1"/></g>` +
        `<g transform="rotate(-12 76 80.5)"><path d="${rr(66, 76, 20, 9, 4.5)}" fill="#9e1a15"/><path d="M69 80.5q2.3 -3 4.6 0t4.6 0 4.6 0" fill="none" stroke="#ffb3ab" stroke-width="1.1"/></g>` +
        `<path d="M33 47q7 -7 14 0M34.5 51.5q5.5 -5.5 11 0M36 56q4 -4 8 0" fill="none" stroke="#33449a" stroke-width="2.1" stroke-linecap="round"/>` +
        [[52, 32], [88, 50], [32, 64], [56, 86], [86, 74], [44, 62], [80, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" opacity=".75"/>`).join('');
    },
    lamp: () => {
      const shade = 'M42 26H78Q82 26 83 30L94 80Q95 86 89 86H31Q25 86 26 80L37 30Q38 26 42 26Z';
      const holes = [];
      [37, 48, 59, 70].forEach((y, r) => { for (let x = 27 + (r % 2) * 5.5; x < 95; x += 11) { const xl = 37 - (y - 30) * 11 / 50, xr = 83 + (y - 30) * 11 / 50; if (x - 6.5 > xl && x + 6.5 < xr) holes.push(hp(hexA(x, y, 4.3, 1, -90))); } });
      return `<ellipse cx="60" cy="58" rx="52" ry="46" fill="url(#aGlow)"/>` +
        ext(`${shade} ${holes.join('')}`, 'r', 5, { under: `<path d="${shade}" fill="url(#aIn)"/>` }) +
        `<ellipse cx="60" cy="86" rx="27" ry="2.6" fill="#ffe7a3"/>` +
        ext(rr(46, 19, 28, 8, 3), 'b', 3) +
        `<rect x="58" y="86" width="4" height="8" fill="url(#aM)"/>` + ext('M42 98Q42 92 50 92H70Q78 92 78 98Z', 'b', 3);
    },
    box: () => {
      const W = 40, D = 28, H = 20, I = (x, y, z) => [56 + (x - y) * .866, 64 + (x + y) * .5 - z];
      const L = (z0, z1) => [I(0, D, z0), I(W, D, z0), I(W, D, z1), I(0, D, z1)], Rf = (z0, z1) => [I(W, 0, z0), I(W, D, z0), I(W, D, z1), I(W, 0, z1)], Tp = z => [I(0, 0, z), I(W, 0, z), I(W, D, z), I(0, D, z)];
      const z0 = H + 11, z1 = z0 + 6;
      let s = pg(L(0, H), 'url(#aR)') + pg(Rf(0, H), '#a51d17') + `<polygon points="${P2(L(0, H))}" fill="url(#aL)"/><polygon points="${P2(Rf(0, H))}" fill="url(#aL)"/>`;
      s += pg(Tp(H), '#ff8a7f') + pg([I(3, 3, H), I(W - 3, 3, H), I(W - 3, D - 3, H), I(3, D - 3, H)], 'url(#aDk)');
      s += [0, 1, 2].map(k => { const a = I(7, D, 5 + k * 4.5), b = I(22, D, 5 + k * 4.5); return `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" stroke="#6a0e0a" stroke-width="1.7" stroke-linecap="round"/>`; }).join('');
      s += pg([I(W, 8, 6.5), I(W, 17, 6.5), I(W, 17, 11), I(W, 8, 11)], '#0a1136');
      const led = I(W, 22, 12); s += `<circle cx="${f(led[0])}" cy="${f(led[1])}" r="3.2" fill="#4fc17a" opacity=".3"/><circle cx="${f(led[0])}" cy="${f(led[1])}" r="1.6" fill="#4fc17a"/>`;
      s += pg([I(2.5, D - 2.5, z0), I(W - 2.5, D - 2.5, z0), I(W - 2.5, D - 2.5, z0 - 3), I(2.5, D - 2.5, z0 - 3)], '#0a1136') + pg([I(W - 2.5, 2.5, z0), I(W - 2.5, D - 2.5, z0), I(W - 2.5, D - 2.5, z0 - 3), I(W - 2.5, 2.5, z0 - 3)], '#0a1136');
      s += pg(L(z0, z1), '#33449a') + pg(Rf(z0, z1), '#1b2a6b') + pg(Tp(z1), '#6d82dc') + `<polygon points="${P2(Tp(z1))}" fill="url(#aL)"/>`;
      s += [[4, 4], [W - 4, 4], [W - 4, D - 4], [4, D - 4]].map(([x, y]) => { const p = I(x, y, z1); return `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="1.9" ry="1.1" fill="#0a1136"/>`; }).join('');
      const c = I(W / 2, D / 2, z1); s += `<polygon points="${P2(hexA(c[0], c[1], 6.5, .55, 0))}" fill="#fff" opacity=".9"/><path d="M${f(c[0] - 3)} ${f(c[1] - 1)}h4.5M${f(c[0] - 1.5)} ${f(c[1] + 1)}h4.5" stroke="#e3322b" stroke-width="1.2" stroke-linecap="round"/>`;
      return s;
    },
    turbine: () => {
      const hub = [54, 36.5], blade = 'M54 36.5C50 28 50.5 16 53 6C54.5 4 56.5 4.5 57 7C58.5 17 58 28 54 36.5Z';
      return ext('M57 40H63L65.5 96H54.5Z', 'm', 3) + `<path d="${rr(57.8, 85, 4.4, 9, 2.2)}" fill="#33449a"/>` +
        ext(rr(50, 31, 24, 11, 5), 'b', 3) +
        [10, 130, 250].map(a => ext(blade, 'r', 3, { rot: [a, hub[0], hub[1]] })).join('') +
        `<circle cx="54" cy="36.5" r="4.8" fill="url(#aM)"/><circle cx="54" cy="36.5" r="1.9" fill="#6c78a5"/>`;
    },
    grip: () => {
      const R = [-24, 62, 62];
      return ext(rr(70, 58.5, 24, 7, 3.5), 'm', 3, { rot: R }) +
        ext(ell(106, 62, 14, 10), 'm', 3, { rot: R, lines: false }) +
        `<g transform="rotate(-24 62 62)"><path d="${ell(106, 62, 10, 6.5)}" fill="#c9d0ea"/><ellipse cx="102" cy="59.5" rx="4" ry="1.8" fill="#fff" opacity=".8"/></g>` +
        ext(rr(12, 48, 62, 28, 14), 'r', 6, { rot: R }) +
        `<g transform="rotate(-24 62 62)">${[0, 1, 2, 3].map(k => `<ellipse cx="${24 + k * 10.5}" cy="62" rx="3.3" ry="10.5" fill="#951812" opacity=".45"/>`).join('')}<rect x="56" y="48" width="6" height="28" fill="url(#aB)"/></g>`;
    },
    bolt: () => {
      const top = hexA(60, 18, 20, .34), dn = p => [p[0], p[1] + 12];
      const nut = hexA(88, 84, 14, .5), dn2 = p => [p[0], p[1] + 8];
      let s = `<rect x="51" y="34" width="18" height="57" fill="url(#aR)"/><rect x="63" y="34" width="6" height="57" fill="#951812" opacity=".55"/><rect x="53" y="34" width="3" height="57" fill="#fff" opacity=".22"/>`;
      for (let y = 40; y <= 88; y += 4.6) s += `<path d="M51 ${f(y + 2.2)}L69 ${f(y)}" stroke="#6a0e0a" stroke-width="1.5"/><path d="M51 ${f(y + 3.6)}L69 ${f(y + 1.4)}" stroke="#ffb3ab" stroke-width=".8" opacity=".6"/>`;
      s += `<path d="M51 90 54 96H66L69 90Z" fill="#951812"/>`;
      s += pg([top[0], top[1], dn(top[1]), dn(top[0])], '#951812') + pg([top[1], top[2], dn(top[2]), dn(top[1])], 'url(#aR)') + pg([top[2], top[3], dn(top[3]), dn(top[2])], '#ff7166') +
        `<polygon points="${P2([top[1], top[2], dn(top[2]), dn(top[1])])}" fill="url(#aL)"/>` + pg(top, '#ff9a8f') + `<polygon points="${P2(hexA(60, 18, 14, .34))}" fill="none" stroke="#ffd6d1" stroke-width="1"/>`;
      s += pg([nut[0], nut[1], dn2(nut[1]), dn2(nut[0])], '#1b2a6b') + pg([nut[1], nut[2], dn2(nut[2]), dn2(nut[1])], '#2a3a8a') + pg([nut[2], nut[3], dn2(nut[3]), dn2(nut[2])], '#33449a') +
        pg(nut, '#6d82dc') + `<path d="${ell(88, 84, 6, 3)}" fill="#0a1136"/><path d="M82.6 85.4q5.4 2.8 10.8 0" fill="none" stroke="#6d82dc" stroke-width="1"/>`;
      return s;
    },
    terrain: () => {
      const I = (x, y, z) => [60 + (x - y) * .866, 70 + (x + y) * .5 - z], S = 25, t = 7;
      let s = `<ellipse class="shd" cx="62" cy="104" rx="46" ry="8"/>` +
        pg([I(-S, S, 0), I(S, S, 0), I(S, S, -t), I(-S, S, -t)], '#33449a') + pg([I(S, -S, 0), I(S, S, 0), I(S, S, -t), I(S, -S, -t)], '#1b2a6b') +
        `<polyline points="${P2([I(-S, S, -t / 2), I(S, S, -t / 2), I(S, -S, -t / 2)])}" fill="none" stroke="#e3322b" stroke-width="1.1"/>` +
        pg([I(-S, -S, 0), I(S, -S, 0), I(S, S, 0), I(-S, S, 0)], '#9fb0f2');
      s += [[-19, 15], [12, 19], [-17, -12], [16, -18]].map(([x, y]) => { const a = I(x, y, 0); return `<path d="M${f(a[0])} ${f(a[1])}l3 -1.6 3 1.6 3 -1.6" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.1" stroke-linecap="round"/>`; }).join('');
      const tops = ['#c4221c', '#d72d26', '#e8392f', '#f2544b', '#ff7166', '#ffffff'], sides = ['#8f1711', '#9e1a15', '#ad1e18', '#b9201a', '#c9281f', '#c3cbe6'];
      let pk;
      for (let i = 0; i < 6; i++) {
        const R = 18.5 * (1 - i * .155), cx = -2 + i * 1.3, cy = 2 - i * 1.6, za = i * 5.2, zb = za + 5.2, plan = [];
        for (let k = 0; k < 28; k++) { const th = k / 28 * Math.PI * 2, r = R * (1 + .15 * Math.sin(2 * th + .8 + i * .3) + .08 * Math.cos(3 * th - .4)); plan.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]); }
        for (let z = za; z < zb - .1; z += 1.3) s += pg(plan.map(p => I(p[0], p[1], z)), sides[i]);
        s += pg(plan.map(p => I(p[0], p[1], zb)), tops[i]);
        pk = I(cx, cy, zb);
      }
      return s + `<path d="M${f(pk[0])} ${f(pk[1])}v-17" stroke="#1b2a6b" stroke-width="1.6" stroke-linecap="round"/><path d="M${f(pk[0])} ${f(pk[1] - 17)}l11 3.5-11 3.5z" fill="#1b2a6b"/>`;
    },
    ring: () => ext(`${ell(60, 65, 27, 30)} ${ell(61, 66, 19.5, 22.5)}`, 'm', 6) +
      ext(rr(52, 30, 16, 8, 2), 'b', 2, { lines: false }) +
      pg([[48, 22], [53, 14], [57, 14], [55, 22]], '#ffb3ab') + pg([[55, 22], [57, 14], [63, 14], [65, 22]], '#ff7166') + pg([[65, 22], [63, 14], [67, 14], [72, 22]], '#e3322b') +
      pg([[48, 22], [60, 22], [60, 36]], '#c4221c') + pg([[60, 22], [72, 22], [60, 36]], '#7d120d') + pg([[55, 22], [65, 22], [60, 36]], '#e3322b') +
      `<path d="M48 22H72" stroke="#ffd6d1" stroke-width=".8"/><path d="${star(73, 11, 5)}" fill="#fff"/><path d="${star(42, 30, 3)}" fill="#fff" opacity=".8"/>`
  };
  const SH = { keyring: 28, stand: 36, gear: 32, bridge: 44, rocket: 28, hand: 28, arch: 44, poly: 38, cell: 36, lamp: 34, box: 30, turbine: 20, grip: 36, bolt: 34, ring: 26 };
  const thumb = s => {
    const a = A[s] || A.keyring;
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${s === 'terrain' ? '' : ped() + `<ellipse class="shd" cx="62" cy="98.5" rx="${SH[s] || 30}" ry="6.2"/>`}${a()}</svg>`;
  };

  /* ---------- boutique ---------- */
  const sh = (cx, rx) => `<ellipse class="shd" cx="${cx}" cy="110" rx="${rx}" ry="5"/>`;
  const lay = (cx, base, ws, h = 3.4) => ws.map((w, i) => `<rect x="${f(cx - w)}" y="${f(base - (i + 1) * h)}" width="${f(2 * w)}" height="${f(h - .8)}" rx="1.3" fill="url(#lg)"/>`).join('');
  const logo = (x, y, s) => `<use href="#mark" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
  const PR = {
    printer: () => sh(86, 50) +
      pg([[40, 16], [52, 8], [130, 8], [118, 16]], '#4a5fc0') + pg([[118, 16], [130, 8], [130, 96], [118, 104]], '#101a4a') +
      `<path d="${rr(40, 16, 78, 88, 8)}" fill="url(#aB)"/><path d="${rr(47, 25, 64, 56, 5)}" fill="url(#aW)"/>` +
      `<rect x="47" y="36" width="64" height="3.2" fill="#9aa5cc"/><path d="${rr(72, 32, 15, 12, 2.5)}" fill="#141832"/><path d="M77.5 44h4l-1 4h-2z" fill="#f2b33d"/>` +
      lay(79.5, 76, [15, 14, 13, 11, 9, 7, 5]) + `<rect x="51" y="76" width="57" height="4" rx="1" fill="#9aa5cc"/>` +
      `<path d="M52 25h14L52 52z" fill="#fff" opacity=".35"/>` +
      `<path d="${rr(47, 88, 30, 10, 2)}" fill="#0b123a"/><rect x="50" y="91" width="16" height="2" rx="1" fill="#5b6fc4"/><rect x="50" y="94.5" width="10" height="1.6" rx=".8" fill="#33449a"/>` +
      logo(84, 87, 12) + `<circle cx="105" cy="93" r="4.3" fill="#e3322b"/><circle cx="103.8" cy="91.8" r="1.4" fill="#fff" opacity=".6"/>`,
    printerPro: () => sh(80, 66) +
      pg([[16, 16], [28, 8], [140, 8], [128, 16]], '#4a5fc0') + pg([[128, 16], [140, 8], [140, 96], [128, 104]], '#101a4a') +
      `<path d="${rr(16, 16, 112, 88, 9)}" fill="url(#aB)"/><path d="${rr(23, 25, 98, 56, 5)}" fill="url(#aW)"/>` +
      `<rect x="23" y="36" width="98" height="3.2" fill="#9aa5cc"/><path d="${rr(56, 32, 28, 12, 2.5)}" fill="#141832"/><path d="M61 44h4l-1 4h-2zM75 44h4l-1 4h-2z" fill="#f2b33d"/><circle cx="28" cy="29.5" r="1.7" fill="#141832"/>` +
      lay(50, 76, [12, 12, 11, 11, 10, 10, 9]) + lay(94, 76, [14, 13, 12, 10, 8, 6, 4]) + `<rect x="27" y="76" width="90" height="4" rx="1" fill="#9aa5cc"/>` +
      `<path d="M28 25h16L28 54z" fill="#fff" opacity=".3"/>` +
      `<path d="${rr(23, 88, 40, 10, 2)}" fill="#0b123a"/><rect x="26" y="91" width="22" height="2" rx="1" fill="#5b6fc4"/><rect x="26" y="94.5" width="14" height="1.6" rx=".8" fill="#33449a"/>` +
      logo(72, 87, 12) + `<circle cx="108" cy="93" r="4" fill="#e3322b"/><circle cx="119" cy="93" r="4" fill="#4fc17a"/>`,
    pack: () => sh(80, 50) +
      pg([[80, 14], [128, 38], [80, 62], [32, 38]], '#4a5fc0') + pg([[32, 38], [80, 62], [80, 108], [32, 84]], 'url(#aB)') + pg([[80, 62], [128, 38], [128, 84], [80, 108]], '#14205a') +
      pg([[32, 56], [80, 80], [80, 90], [32, 66]], '#e3322b') + pg([[80, 80], [128, 56], [128, 66], [80, 90]], '#b71f19') +
      pg([[53, 27.5], [59, 24.5], [107, 48.5], [101, 51.5]], '#ff6259', ' opacity=".9"') +
      `<g transform="matrix(1 .5 0 1 50 77)">${logo(0, 0, 12)}</g>`,
    spool: c => sh(84, 46) +
      `<circle cx="88" cy="53" r="45" fill="#aab4dc"/><circle cx="84" cy="55.5" r="40" fill="${c}"/><circle cx="84" cy="55.5" r="40" fill="url(#aSp)"/>` +
      [34, 28, 22].map(r => `<circle cx="84" cy="55.5" r="${r}" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="1.2"/>`).join('') +
      `<path d="M56 34A34 34 0 0 1 98 25" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="${circ(80, 58, 45)} ${circ(80, 58, 39.5)}" fill-rule="evenodd" fill="#eef1fb" stroke="#c3cbe6"/>` +
      [0, 120, 240].map(a => `<rect x="77" y="16" width="6" height="30" rx="3" fill="#eef1fb" stroke="#c3cbe6" transform="rotate(${a} 80 58)"/>`).join('') +
      `<circle cx="80" cy="58" r="14" fill="#fff" stroke="#c3cbe6" stroke-width="2"/><circle cx="80" cy="58" r="5.5" fill="#1b2a6b"/>` +
      `<path d="M121 68C130 72 136 82 130 94" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><path d="M121 68C130 72 136 82 130 94" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2.6" stroke-linecap="round"/>`,
    spools: () => [['#2a3f9f', 0, 34], ['#2f9e5b', 56, 34], ['#e3322b', 28, 44]].map(([c, x, y]) => `<g transform="translate(${x} ${y}) scale(.62)">${PR.spool(c)}</g>`).join(''),
    packBig: () => `<g transform="translate(-18 6) scale(.86)">${PR.pack()}</g><g transform="translate(62 36) scale(.6)">${PR.printer()}</g>`,
    kit: () => `<g transform="translate(-14 6) scale(.9)">${PR.pack()}</g><g transform="translate(70 4) scale(.74)">${A.grip()}</g>`,
    plate: () => sh(84, 56) + `<path d="M26 74 104 62 136 86 58 98Z" fill="#9aa5cc"/><path d="M22 60 100 48 132 72 54 84Z" fill="#dfe4f4" stroke="#b9c2e2"/><path d="M42 57 74 81M62 54 94 78M82 51 114 75M37 70 115 58M48 78 126 66" stroke="#b9c2e2" stroke-width="1.2"/>` + lay(78, 70, [10, 9, 8, 7, 6], 3),
    nozzle: () => sh(80, 30) + `<path d="M62 18h36l8 14-8 14H62l-8-14z" fill="#f2b33d"/><path d="M62 18h36l4 7H58z" fill="#f8cf72"/><rect x="68" y="46" width="24" height="22" fill="#d99a24"/><path d="M68 50h24M68 56h24M68 62h24" stroke="#b37a12" stroke-width="2"/><path d="M68 68h24l-8 22h-8z" fill="#f2b33d"/><circle cx="80" cy="92" r="2.4" fill="#141832"/>`,
    tools: () => sh(84, 56) +
      `<g transform="rotate(-16 70 50)"><path d="M70 45H116L128 50 116 55H70Z" fill="url(#aM)" stroke="#a5b0d6"/><path d="${rr(22, 42, 52, 16, 8)}" fill="url(#aB)"/><rect x="30" y="46.5" width="32" height="2.5" rx="1.2" fill="#fff" opacity=".3"/></g>` +
      `<path d="M97 71Q90 88 80 104" fill="none" stroke="#951812" stroke-width="10" stroke-linecap="round"/><path d="M97 71Q90 88 80 104" fill="none" stroke="#e3322b" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M103 71Q110 88 120 104" fill="none" stroke="#951812" stroke-width="10" stroke-linecap="round"/><path d="M103 71Q110 88 120 104" fill="none" stroke="#e3322b" stroke-width="7" stroke-linecap="round"/>` +
      pg([[92, 68], [96, 42], [101, 40], [100, 68]], '#eef1fb', ' stroke="#a5b0d6"') + pg([[100, 68], [101, 40], [106, 42], [108, 68]], '#c3cbe6', ' stroke="#a5b0d6"') +
      `<circle cx="100" cy="70" r="4.6" fill="#1b2a6b"/><circle cx="100" cy="70" r="1.6" fill="#9fb0f2"/>`,
    svcSub: () => sh(80, 58) + `<g transform="translate(0 20)">` +
      `<path d="${rr(40, 12, 80, 56, 6)}" fill="url(#aB)"/><rect x="45" y="17" width="70" height="44" rx="2" fill="#f6f8ff"/><path d="M47 17H113Q115 17 115 19V24H45V19Q45 17 47 17Z" fill="#e3322b"/>` +
      [50, 72, 94].map((x, i) => `<rect x="${x}" y="29" width="17" height="27" rx="2" fill="#fff" stroke="#dfe4f6"/><rect x="${x + 2}" y="31" width="13" height="10" rx="1.5" fill="${['#e3322b', '#33449a', '#f2b33d'][i]}"/><rect x="${x + 2}" y="44" width="11" height="2" rx="1" fill="#c3cbe6"/><rect x="${x + 2}" y="48" width="8" height="2" rx="1" fill="#c3cbe6"/>`).join('') +
      `<path d="M32 68H128L138 81Q139 85 134 85H26Q21 85 22 81Z" fill="url(#aM)" stroke="#a5b0d6"/><rect x="68" y="76" width="24" height="4" rx="2" fill="#c3cbe6"/>` +
      `<circle cx="124" cy="16" r="14" fill="#e3322b" stroke="#fff" stroke-width="3"/><path d="M117.5 16.5 122 21 130.5 12" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    svcInstall: () => sh(80, 56) +
      `<path d="M38 60 46 46H114L122 60Z" fill="#7d120d"/>` +
      `<path d="M64 50V38Q64 34 68 34H92Q96 34 96 38V50" fill="none" stroke="#1b2a6b" stroke-width="6" stroke-linecap="round"/>` +
      `<g transform="rotate(26 100 40)">${wrench(100, 22, 40)}</g>` +
      `<g transform="rotate(-24 60 44)"><rect x="58" y="10" width="4" height="30" rx="1" fill="url(#aM)" stroke="#a5b0d6" stroke-width=".8"/><path d="${rr(54, 36, 12, 26, 5)}" fill="url(#aB)"/></g>` +
      `<path d="${rr(34, 58, 92, 46, 6)}" fill="url(#aR)"/><path d="${rr(34, 58, 92, 46, 6)}" fill="url(#aL)"/><rect x="34" y="58" width="92" height="7" fill="#951812" opacity=".55"/>` +
      `<path d="${rr(73, 66, 14, 9, 2)}" fill="#1b2a6b"/><rect x="77" y="69.5" width="6" height="2" rx="1" fill="#9fb0f2"/>`,
    svcTrain: () => sh(80, 50) +
      `<path d="M64 84 52 108M96 84 108 108M80 84V104" stroke="#1b2a6b" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="${rr(28, 14, 104, 72, 6)}" fill="url(#aB)"/><rect x="33" y="19" width="94" height="62" rx="3" fill="#f6f8ff"/>` +
      lay(56, 74, [18, 16, 14, 12, 10, 8, 6, 4, 2], 5) +
      `<rect x="84" y="28" width="34" height="4" rx="2" fill="#1b2a6b"/><rect x="84" y="37" width="26" height="3" rx="1.5" fill="#c3cbe6"/>` +
      [48, 57, 66].map(y => `<circle cx="87" cy="${y}" r="2.4" fill="#e3322b"/><rect x="92" y="${y - 1.5}" width="24" height="3" rx="1.5" fill="#c3cbe6"/>`).join('') +
      `<rect x="30" y="85" width="100" height="4" rx="2" fill="#33449a"/><rect x="104" y="81.5" width="12" height="3.5" rx="1.5" fill="#e3322b"/>` +
      `<polygon points="${P2(hexA(127, 19, 14, 1, -90))}" fill="#e3322b" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M121 19.5 125 23.5 133 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    svcMaint: () => sh(80, 50) +
      `<path d="${rr(38, 18, 76, 86, 8)}" fill="#fff" stroke="#dfe4f6" stroke-width="1.5"/><path d="M38 36V26Q38 18 46 18H106Q114 18 114 26V36Z" fill="url(#aR)"/>` +
      `<rect x="53" y="11" width="5" height="14" rx="2.5" fill="#1b2a6b"/><rect x="94" y="11" width="5" height="14" rx="2.5" fill="#1b2a6b"/>` +
      [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => { const x = 45 + c * 16, y = 43 + r * 14, on = r === 1 && c === 2, bl = r === 3 && c === 0; return `<rect x="${x}" y="${y}" width="12" height="10" rx="2.5" fill="${on ? '#e3322b' : bl ? '#33449a' : '#e6eafa'}"/>` + (on ? `<path d="M${x + 3} ${y + 5.2} ${x + 5.3} ${y + 7.4} ${x + 9.2} ${y + 3}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` : ''); }).join('')).join('') +
      `<g transform="rotate(38 116 78)">${wrench(116, 62, 34)}</g>`
  };
  const prod = (k, hex) => `<svg viewBox="0 0 160 120" aria-hidden="true">${PR[k] ? PR[k](hex) : ''}</svg>`;

  /* ---------- médaille de certification ---------- */
  const medal = () => {
    const H = (R, x = 130, y = 110) => P2(hexA(x, y, R, 1, -90));
    return `<defs><clipPath id="mdc"><polygon points="${H(86)}"/></clipPath></defs>` +
      `<path d="M96 172 70 264 91 253 104 274 128 186Z" fill="#fff"/><path d="M108.2 177.9 115.8 180.1 96.2 246.1 88.6 243.9Z" fill="#1b2a6b"/>` +
      `<path d="M164 172 190 264 169 253 156 274 132 186Z" fill="#e6eaf8"/><path d="M151.8 177.9 144.2 180.1 163.8 246.1 171.4 243.9Z" fill="#1b2a6b"/>` +
      `<polygon points="${H(100, 136, 118)}" fill="#000" opacity=".18"/>` +
      `<polygon points="${H(100)}" fill="url(#aM)"/><polygon points="${H(93)}" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>` +
      `<polygon points="${H(86)}" fill="url(#aB)"/><polygon points="${H(86)}" fill="url(#aL)"/>` +
      `<g clip-path="url(#mdc)"><path d="M40 84 124 8 146 26 62 102Z" fill="#fff" opacity=".1"/></g>` +
      `<g transform="translate(27.6 7.6) scale(3.2)">${THREAD}</g>` +
      [[222, 46, 11], [238, 74, 6], [32, 196, 8]].map(([x, y, r]) => `<path d="${star(x, y, r)}" fill="#fff"/>`).join('');
  };

  return { thumb, prod, medal };
})();
