// Fichas de dic 2026: los 5 ejercicios que Leo creó al cambiar reciben dibujo y "Cómo se hace" al abrir la app.
const H = require('./util.js');
(async () => {
  const h = await H(8845, '2026-12-10T08:00:00-05:00'); const {device, ST, ok} = h;
  const p = await device(); await p.locator('[data-pick].on').click(); await p.waitForTimeout(200);
  const names = ['Tríceps con banda', 'Pinza con disco hacia arriba', 'Flexiones diamante', 'Bíceps con isométrico', 'Desviación cubital con banda isométrico'];
  await p.evaluate(names => { const s = JSON.parse(localStorage.getItem('fibra-state-v1'));
    names.forEach((n, i) => s.exercises.push({id: 'nx' + i, name: n, zone: 'Otro', sets: 2, reps: 10, unit: 'reps', load: '', notes: '', art: '', media: [], confirmed: false, loadHistory: []}));
    s.sessions[0].items.push('nx3'); localStorage.setItem('fibra-state-v1', JSON.stringify(s)); }, names);
  await p.reload(); await p.waitForTimeout(400); await p.locator('[data-pick].on').click(); await p.waitForTimeout(200);
  const st = await ST(p), nx = st.exercises.filter(e => /^nx/.test(e.id));
  ok(nx.length === 5 && nx.every(e => e.art && e.notes), 'los 5 tienen dibujo y Cómo se hace ' + JSON.stringify(nx.map(e => [e.name, e.art])));
  await p.locator('[data-tab="rutina"]').click(); await p.waitForTimeout(300);
  ok(await p.locator('[data-fichas]').count() === 0, 'ya no pide fichas');
  // el dibujo animado se abre en la hoja del ejercicio
  await p.locator('[data-tab="hoy"]').click(); await p.waitForTimeout(300);
  await p.locator('.thumb[data-detail="nx3"]').click(); await p.waitForTimeout(600);
  ok(await p.locator('.sheet svg.ill').count() >= 1, 'la hoja muestra el dibujo');
  ok(/aguanta|Los dos|derecho|izquierdo/i.test(await p.locator('.sheet').innerText()), 'con las indicaciones del movimiento');
  ok(h.errors.length === 0, 'sin errores ' + h.errors.join(';'));
  await h.close();
})();
