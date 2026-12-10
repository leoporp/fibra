// Ejercicios extra (fuera de la rutina) en Hoy y en días pasados: quedan hechos, cuentan para la meta y no mueven la rotación.
const H = require('./util.js');
(async () => {
  const h = await H(8843, '2026-12-10T08:00:00-05:00'); const {device, ST, ok} = h;
  const p = await device(); await p.locator('[data-pick].on').click(); await p.waitForTimeout(200);
  const eyebrow = () => p.locator('.hero .eyebrow').innerText();
  const goal = () => p.locator('.week-card .wk').innerText();
  const s0 = await eyebrow();
  // Hoy: agregar uno que no está en la sesión
  const st0 = await ST(p); const sess = st0.sessions.find(s => ('Sesión ' + 'ABCD'[st0.sessions.indexOf(s)]) === s0) || st0.sessions[0];
  const outside = st0.exercises.find(e => !sess.items.includes(e.id));
  const before = await p.locator('[data-toggle]').count();
  await p.selectOption('#x-add', outside.id); await p.locator('[data-xadd]').click(); await p.waitForTimeout(300);
  let st = await ST(p), l = st.logs['2026-12-10'];
  ok(await p.locator('[data-toggle]').count() === before + 1 && l.extra && l.extra.includes(outside.id) && l.done[outside.id], 'Hoy: el extra queda en la lista y hecho');
  ok(/Extra/.test(await p.locator('.ex.on').last().innerText()), 'Hoy: se ve la etiqueta Extra');
  ok(/0 de 4/.test(await goal()), 'un extra solo no cumple el día: ' + await goal());
  ok(!(await p.locator('#x-add option').allInnerTexts()).includes(outside.name), 'el extra ya no sale en el selector');
  // quitarle la marca lo saca del día
  await p.locator('[data-toggle="' + outside.id + '"]').click(); await p.waitForTimeout(300);
  st = await ST(p); l = st.logs['2026-12-10'];
  ok(await p.locator('[data-toggle]').count() === before && !(l.extra || []).includes(outside.id) && !l.done[outside.id], 'quitarle la marca lo saca de hoy');

  // Ayer (cita con Santiago): solo extras, sin sesión
  await p.locator('[data-tab="progreso"]').click(); await p.waitForTimeout(300);
  await p.locator('.dayrow[data-editday="2026-12-09"]').click(); await p.waitForTimeout(300);
  const picks = st.exercises.slice(-3).map(e => e.id);
  for (const id of picks){ await p.selectOption('#pex-add', id); await p.locator('[data-pexadd]').click(); await p.waitForTimeout(150); }
  ok(await p.locator('#pastex .xtag').count() === 3, 'ayer: 3 extras con etiqueta');
  await p.locator('#e-save').click(); await p.waitForTimeout(400);
  const toast = await p.locator('#toast').innerText();
  st = await ST(p); l = st.logs['2026-12-09'];
  ok(l.extra && l.extra.length === 3 && picks.every(id => l.done[id]) && !l.session, 'ayer: 3 extras hechos, sin sesión ' + JSON.stringify(l));
  ok(/Ayer cuenta como día cumplido/.test(toast), 'con media sesión típica (3 de 5) el día cuenta: ' + toast);
  await p.locator('[data-tab="hoy"]').click(); await p.waitForTimeout(300);
  ok(/1 de 4/.test(await goal()), 'la meta de la semana suma ayer: ' + await goal());
  ok(await eyebrow() === s0, 'los extras no mueven la rotación de sesiones (' + await eyebrow() + ')');
  // quitar uno en el día pasado: ya no alcanza
  await p.locator('[data-tab="progreso"]').click(); await p.waitForTimeout(300);
  await p.locator('.dayrow[data-editday="2026-12-09"]').click(); await p.waitForTimeout(300);
  await p.locator('[data-pex="' + picks[0] + '"]').click(); await p.waitForTimeout(150);
  ok(await p.locator('#pastex .xtag').count() === 2, 'quitarle la marca a un extra lo saca de la lista');
  await p.locator('#e-save').click(); await p.waitForTimeout(400);
  st = await ST(p); l = st.logs['2026-12-09'];
  ok(l.extra.length === 2 && !l.done[picks[0]], 'quedan 2 extras');
  await p.locator('[data-tab="hoy"]').click(); await p.waitForTimeout(300);
  ok(/0 de 4/.test(await goal()), 'con 2 de 5 ya no cuenta: ' + await goal());
  ok(h.errors.length === 0, 'sin errores ' + h.errors.join(';'));
  await h.close();
})();
