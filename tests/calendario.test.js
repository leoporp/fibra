// Calendario de citas con Santiago: marcar y quitar citas, próxima cita, resumen semanal y vista del modo fisio.
const H = require('./util.js');
(async () => {
  const h = await H(8844, '2026-12-10T08:00:00-05:00'); const {device, ST, ok} = h;
  const p = await device();
  await p.locator('[data-tab="rutina"]').click(); await p.waitForTimeout(300);
  ok(/Diciembre 2026/.test(await p.locator('.cal .calhead').innerText()), 'calendario del mes actual');
  ok(await p.locator('.cal [data-calday]').count() === 31, '31 días tocables');
  // marcar la cita de ayer
  await p.locator('[data-calday="2026-12-09"]').click(); await p.waitForTimeout(150);
  ok(/Ayer/.test(await p.locator('.calsel').innerText()), 'el día elegido se muestra abajo');
  await p.locator('[data-calmark="2026-12-09"]').click(); await p.waitForTimeout(300);
  let st = await ST(p);
  ok(st.visits && st.visits.length === 1 && st.visits[0].d === '2026-12-09', 'cita guardada');
  ok(/Última cita: 9 de dic/.test(await p.locator('.item.cita > p').first().innerText()), 'la tarjeta dice la última cita');
  ok(await p.locator('.cd.vis').count() === 1, 'el día se ve como cita');
  // próxima cita
  await p.locator('[data-calday="2026-12-30"]').click(); await p.waitForTimeout(150);
  await p.locator('[data-calnext="2026-12-30"]').click(); await p.waitForTimeout(300);
  st = await ST(p); ok(st.nextVisit === '2026-12-30', 'próxima cita guardada');
  ok(/Próxima: 30 de dic \(en 20 días\)/.test(await p.locator('.item.cita > p').first().innerText()), 'la tarjeta dice la próxima: ' + await p.locator('.item.cita > p').first().innerText());
  ok(await p.locator('.cd.nxt').count() === 1, 'la próxima se ve punteada');
  // otro mes y volver
  await p.locator('[data-calnav="1"]').click(); await p.waitForTimeout(150);
  ok(/Enero 2027/.test(await p.locator('.cal .calhead').innerText()), 'mes siguiente');
  await p.locator('[data-calnav="0"]').click(); await p.waitForTimeout(150);
  ok(/Diciembre 2026/.test(await p.locator('.cal .calhead').innerText()), 'vuelve al mes actual');
  // resumen semanal para el bot
  await p.locator('[data-tab="progreso"]').click(); await p.waitForTimeout(300);
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await p.locator('[data-workcopy]').click(); await p.waitForTimeout(300);
  const t = await p.evaluate(() => navigator.clipboard.readText());
  ok(/Última cita de fisioterapia: hace 1 día/.test(t) && /Próxima cita de fisioterapia: en 20 días/.test(t), 'el resumen trae la última y la próxima cita');
  // modo fisio: calendario solo para mirar; guardar no duplica la cita del día
  await p.locator('[data-tab="rutina"]').click(); await p.waitForTimeout(300);
  await p.locator('[data-calday="2026-12-10"]').click(); await p.locator('[data-calmark="2026-12-10"]').click(); await p.waitForTimeout(300);
  await p.locator('[data-fisio]').click(); await p.waitForTimeout(400);
  ok(await p.locator('.sheet .cal').count() === 1 && await p.locator('.sheet .cal [data-calday]').count() === 0, 'el modo fisio muestra el calendario sin poder tocar días');
  await p.locator('[data-fsum]').click(); await p.locator('[data-fsave]').click(); await p.waitForTimeout(400);
  st = await ST(p); ok(st.visits.filter(v => v.d === '2026-12-10').length === 1, 'una sola cita por día aunque se guarde el modo fisio');
  // quitar una cita pide confirmación
  await p.locator('[data-calday="2026-12-09"]').click(); await p.waitForTimeout(150);
  await p.locator('[data-calunmark="2026-12-09"]').click(); await p.waitForTimeout(150);
  st = await ST(p); ok(st.visits.length === 2, 'el primer toque no quita la cita');
  await p.locator('[data-calunmark="2026-12-09"]').click(); await p.waitForTimeout(300);
  st = await ST(p); ok(st.visits.length === 1 && st.visits[0].d === '2026-12-10', 'el segundo toque la quita');
  ok(h.errors.length === 0, 'sin errores ' + h.errors.join(';'));
  await h.close();
})();
