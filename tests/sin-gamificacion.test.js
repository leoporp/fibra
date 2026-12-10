// Sin puntos, niveles, recompensas ni fondo (dic 2026): solo queda la meta semanal.
const H = require('./util.js');
(async () => {
  const h = await H(8842, '2026-10-10T21:00:00-05:00'); const {device, ok} = h;
  const p = await device(); await p.locator('[data-pick].on').click(); await p.waitForTimeout(200); await p.evaluate(h.SEED); await p.reload(); await p.waitForTimeout(400);
  const hoy = await p.locator('main, body').first().innerText();
  ok(await p.locator('.fundline').count() === 0 && !/fondo|recompensa|\$/i.test(hoy), 'Hoy sin fondo ni recompensas');
  ok(/de 4 días|Meta cumplida/.test(await p.locator('.week-card .wk').innerText()), 'Hoy conserva la meta semanal');
  // completar la sesión de hoy: avisos sin puntos ni plata
  const n = await p.locator('[data-toggle]').count(); const toasts = [];
  for (let i = 0; i < n; i++){ await p.locator('[data-toggle]').nth(i).click(); await p.waitForTimeout(120); toasts.push(await p.locator('#toast').innerText()); }
  ok(toasts.every(t => !/\+|\$|nivel|recompensa|fondo/i.test(t)), 'avisos sin puntos, nivel, recompensas ni fondo: ' + toasts.filter(Boolean).join(' | '));
  ok(toasts.some(t => /Día cumplido para la meta|Sesión completa|Meta de la semana cumplida/.test(t)), 'sigue avisando la meta y la sesión completa');
  await p.locator('[data-tab="progreso"]').click(); await p.waitForTimeout(400);
  const prog = await p.locator('body').innerText();
  ok((await p.locator('h1').innerText()) === 'Cómo vas.', 'título de Progreso sin nivel');
  ok(await p.locator('.fibers.hero').count() === 0 && !/pts|racha|Tu fondo|Recompensas|Registrar un gusto/.test(prog), 'Progreso sin nivel, racha, fondo ni recompensas');
  ok((await p.locator('h2').first().innerText()).startsWith('Dolor'), 'la gráfica de dolor va primero');
  ok(h.errors.length === 0, 'sin errores ' + h.errors.join(';'));
  await h.close();
})();
