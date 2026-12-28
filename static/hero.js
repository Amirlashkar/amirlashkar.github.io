/* Original retro-pixel artwork for the two CV variants. No external assets. */
(() => {
  'use strict';
  const art = document.querySelector('[data-hero]');
  if (!art) return;
  const canvas = art.querySelector('canvas');
  const toggle = art.querySelector('button');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isBrain = art.dataset.hero === 'brain';
  const colors = ['#8f8aff', '#7ce7dc', '#ff843d', '#f8f3eb'];
  const tau = Math.PI * 2;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  let seed = isBrain ? 5813 : 1117;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + ((a.z || 0) - (b.z || 0)) ** 2;
  const nodes = [], edges = [];
  const join = (a, b, weight = 1) => {
    if (a === b) return;
    const [i, j] = a < b ? [a, b] : [b, a];
    if (!edges.some(e => e.a === i && e.b === j)) edges.push({a: i, b: j, weight, phase: rand(), color: nodes[i].color});
  };

  function graph() {
    // Cluster hubs, their neighbourhoods, and longer inter-cluster bridges.
    const clusters = [
      [-.68, -.28, 12, 0], [-.19, -.57, 14, 1], [.49, -.43, 12, 0],
      [.67, .30, 13, 2], [.01, .51, 15, 1], [-.52, .43, 11, 0],
      [.04, -.01, 7, 2]
    ];
    const hubs = [];
    for (const [cx, cy, amount, color] of clusters) {
      const hub = nodes.length;
      hubs.push(hub);
      nodes.push({x: cx, y: cy, color, size: 7, phase: rand() * tau, hub: true});
      for (let i = 0; i < amount; i++) {
        const angle = i * 2.399963 + rand() * .45;
        const radius = .11 + Math.sqrt(rand()) * .24;
        nodes.push({x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius * .82, color: rand() < .18 ? 3 : color,
          size: rand() < .16 ? 4 : 2 + Math.floor(rand() * 2), phase: rand() * tau});
        const id = nodes.length - 1;
        const nearby = nodes.slice(hub, id).map((n, k) => ({id: hub + k, d: dist2(n, nodes[id])})).sort((a,b) => a.d-b.d);
        join(id, nearby[0].id, .95);
        if (nearby[1] && rand() < .64) join(id, nearby[1].id, .7);
        if (i % 5 === 0) join(id, hub, .9);
      }
    }
    for (const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,6],[3,6],[5,6],[2,6],[4,6]]) join(hubs[a], hubs[b], 1.4);
  }

  function brain() {
    // Two rounded hemispheres, a smaller cerebellum and a short brain stem.
    // Latitudinal folds are generated mathematically, not from a stock mesh.
    function lobe(count, cx, cy, cz, rx, ry, rz, color, folded, side = 0) {
      const start = nodes.length;
      for (let i = 0; i < count; i++) {
        const u = 1 - 2 * (i + .5) / count;
        const angle = i * 2.399963 + (rand() - .5) * .28;
        const ring = Math.sqrt(1 - u * u);
        const xx = Math.cos(angle) * ring;
        const zz = Math.sin(angle) * ring;
        const crease = folded ? 1 + .075 * Math.sin(19 * xx + 5 * Math.sin(u * 7) + zz * 5) + .035 * Math.cos(13 * u + 7 * zz) : 1;
        // Broad frontal region and lower cerebellar indentation create a brain-like outline.
        const x = cx + xx * rx * crease;
        let y = cy + u * ry * crease;
        if (folded && u > .25 && xx > .25) y -= .13 * ((xx - .25) / .75);
        const z = cz + zz * rz * crease;
        if (side && side * z < .015) continue;
        const tint = rand();
        nodes.push({x, y, z, color: tint < .055 ? 2 : tint < .12 ? 3 : color,
          size: rand() < .08 ? 3 : 2, phase: rand() * tau});
      }
      return [start, nodes.length];
    }
    const lobes = [
      lobe(228, -.12, -.18, -.35, 1.00, .73, .40, 0, true, -1),
      lobe(228, -.12, -.18, .35, 1.00, .73, .40, 1, true, 1),
      lobe(64, .48, .46, 0, .45, .31, .49, 0, true),
      lobe(35, .08, .68, 0, .19, .40, .19, 1, false)
    ];
    for (const [start, end] of lobes) {
      for (let i = start; i < end; i++) {
        const near = [];
        for (let j = start; j < end; j++) if (i !== j) near.push({j, d: dist2(nodes[i], nodes[j])});
        near.sort((a,b) => a.d - b.d);
        for (const n of near.slice(0, i % 4 === 0 ? 3 : 2)) if (n.d < .15) join(i, n.j, .7);
      }
    }
    // A few pathways connect different regions.
    for (let i = 0; i < 30; i++) {
      const [a0,a1] = lobes[i % lobes.length];
      const [b0,b1] = lobes[(i + 1) % lobes.length];
      const a = a0 + Math.floor(rand() * (a1 - a0));
      let b = b0, best = Infinity;
      for (let j = b0; j < b1; j++) { const d = dist2(nodes[a], nodes[j]); if (d < best) { best = d; b = j; } }
      if (best < .35) join(a,b,.8);
    }
  }
  if (isBrain) brain(); else graph();

  let width = 1, height = 1, raf = 0, last = 0, time = 0;
  let visible = true, paused = false, rotation = -.24, inertia = 0, dragging = false, previousX = 0;
  const pointer = {x: 0, y: 0, active: false};
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  paused = motion.matches;
  const screen = [];

  function resize() {
    const box = art.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = Math.round(box.width); height = Math.round(box.height);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * ratio)); canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    draw(time);
  }

  function line(a,b,color,alpha,weight = 1) {
    ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = weight;
    ctx.beginPath(); ctx.moveTo(Math.round(a.x) + .5, Math.round(a.y) + .5); ctx.lineTo(Math.round(b.x) + .5, Math.round(b.y) + .5); ctx.stroke();
  }
  function square(x,y,size,color,alpha) {
    ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.fillRect(Math.round(x-size/2), Math.round(y-size/2), size, size);
  }
  function cross(x,y,color,alpha) {
    square(x,y,3,color,alpha); square(x-3,y,1,color,alpha); square(x+3,y,1,color,alpha); square(x,y-3,1,color,alpha); square(x,y+3,1,color,alpha);
  }

  function draw(t) {
    ctx.clearRect(0,0,width,height);
    // Very faint pixel reference grid, fading toward its edges.
    for (let y = 16; y < height - 19; y += 24) for (let x = 16; x < width - 8; x += 24) {
      const d = Math.hypot((x-width/2)/(width*.62), (y-height/2)/(height*.65));
      if (d < .95) square(x,y,1,colors[0],.14*(1-d));
    }
    const centerX = width * .50, centerY = height * .47;
    const scale = Math.min(width * .43, height * .42);
    const angle = rotation + Math.sin(t * .27) * .25;
    const c = Math.cos(angle), s = Math.sin(angle);
    const tilt = -.14 + Math.cos(t * .34) * .04;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      let x, y, z = 0;
      if (isBrain) {
        const xx = n.x * c + n.z * s, zz = n.z * c - n.x * s;
        const yy = n.y * ct - zz * st; z = n.y * st + zz * ct;
        const perspective = 1 + z * .13;
        x = centerX + xx * scale * perspective;
        y = centerY + yy * scale * perspective;
      } else {
        x = centerX + (n.x + Math.sin(t * .43 + n.phase) * .035) * Math.min(width * .43, height * .72);
        y = centerY + (n.y + Math.cos(t * .51 + n.phase) * .045) * Math.min(height * .47, width * .36);
      }
      if (pointer.active && !paused && !dragging) {
        const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx,dy);
        if (d > .1 && d < 72) { const force = (1 - d / 72) * (isBrain ? 7 : 12); x += dx/d*force; y += dy/d*force; }
      }
      screen[i] = {x,y,z, n};
    }
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i], a = screen[e.a], b = screen[e.b];
      const depth = isBrain ? clamp(.8 + (a.z+b.z)*.2,.35,1.15) : 1;
      line(a,b,colors[e.color],(isBrain ? .20 : .31) * e.weight * depth,1);
      if (i % (isBrain ? 9 : 3) === 0) {
        const p = (t * (isBrain ? .21 : .17) + e.phase) % 1;
        if (p < .76) { const f = p/.76; square(lerp(a.x,b.x,f),lerp(a.y,b.y,f),2,colors[i % 5 === 0 ? 2 : 1],.6 + .3*Math.sin(f*Math.PI)); }
      }
    }
    const ordered = isBrain ? screen.slice().sort((a,b) => a.z-b.z) : screen;
    for (const p of ordered) {
      const {x,y,z,n} = p;
      const pulse = .8 + .2*Math.sin(t*1.35+n.phase);
      const alpha = clamp((isBrain ? .65 + z*.24 : .96) * pulse,.24,1);
      if (n.hub) {
        ctx.globalAlpha = .23; ctx.strokeStyle = colors[n.color]; ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(x)-6.5, Math.round(y)-6.5,13,13);
        square(x,y,9,colors[n.color],.12); square(x,y,5,colors[n.color],.95); square(x,y,2,colors[3],.95);
      } else square(x,y,n.size,colors[n.color],alpha);
    }
    // Sparse registration accents belong to the artwork, not the content.
    cross(width*.12,height*.18,colors[0],.26);
    cross(width*.87,height*.8,colors[1],.25);
    ctx.globalAlpha = 1;
  }

  function running() { return !paused && visible && !document.hidden; }
  function updateToggle() {
    toggle.textContent = paused ? 'Play motion' : 'Pause motion';
    toggle.setAttribute('aria-pressed', String(paused));
  }
  function sync() {
    if (running() && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (!running() && raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
  }
  function frame(now) {
    raf = 0;
    if (!running()) return;
    if (!last || now - last >= 30) {
      const dt = last ? Math.min((now-last)/1000,.065) : 0;
      last = now; time += dt;
      if (isBrain && !dragging) { rotation += inertia*dt*60; inertia *= Math.pow(.92, dt*60); }
      draw(time);
    }
    raf = requestAnimationFrame(frame);
  }
  function setPaused(value) {
    paused = value; inertia = 0; pointer.active = false; dragging = false;
    updateToggle(); sync(); draw(time);
  }
  art.hidden = false;
  art.parentElement.setAttribute('data-visual-ready','');
  toggle.hidden = false; updateToggle(); resize();
  toggle.addEventListener('click', () => setPaused(!paused));
  const motionChange = e => setPaused(e.matches);
  if (motion.addEventListener) motion.addEventListener('change', motionChange);
  else if (motion.addListener) motion.addListener(motionChange);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(art);
  else window.addEventListener('resize',resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, {threshold: 0}).observe(art);
  document.addEventListener('visibilitychange',sync);
  canvas.addEventListener('pointermove', e => {
    if (paused) return;
    const box = canvas.getBoundingClientRect();
    pointer.x = e.clientX - box.left; pointer.y = e.clientY - box.top; pointer.active = true;
    if (dragging) { const delta = clamp(e.clientX-previousX,-30,30); inertia = delta*.006; rotation += inertia; previousX = e.clientX; }
  });
  canvas.addEventListener('pointerleave', () => { pointer.active = false; });
  if (isBrain) {
    canvas.addEventListener('pointerdown', e => { if (paused || !e.isPrimary || e.button !== 0) return; dragging = true; previousX=e.clientX; inertia=0; canvas.setPointerCapture(e.pointerId); });
    const endDrag = () => { dragging = false; pointer.active = false; };
    canvas.addEventListener('pointerup',endDrag); canvas.addEventListener('pointercancel',endDrag); canvas.addEventListener('lostpointercapture',endDrag);
  }
  sync();
})();
