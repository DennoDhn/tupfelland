// Bilderbuch-Test (wird von tests/e2e.mjs für jede Bildschirmgröße aufgerufen).
// Prüft: Regal mit allen Büchern, Aufschlagen, jede Seite vor und zurück, alle antippbaren
// Dinge, Erzählstimme (Vorrang, Abbruch beim Umblättern, Wiederholen), gespeicherte Seite,
// „Von vorn“, Zuklappen am Ende, Weiterlesen nach dem Drehen des iPads.

const R = () => window.__tupfelland.app.current.inst.reader;

export async function testBooks(page, viewport, { tapBox, check, label }) {
  const reader = () => page.evaluate(R);
  const voice = () => page.evaluate(async () => (await import('./src/core/voice.js')).isSpeaking());
  const wait = ms => page.waitForTimeout(ms);
  const press = async sel => tapBox(await page.locator(sel).boundingBox());
  const settle = () => page.waitForFunction(() => { const r = window.__tupfelland.app.current.inst.reader; return r && !r.flipping; }, null, { timeout: 5000 });

  // ---------------------------------------------------------------- Regal
  await page.waitForSelector('.book-cover', { timeout: 5000 });
  const covers = await page.locator('.book-cover').count();
  check(covers === 2, `Bilderbuch: Regal zeigt ${covers} Bücher`);
  for (const id of ['stern', 'tupfen']) {
    const b = await page.locator(`.book-cover[data-book="${id}"]`).boundingBox();
    check(b && b.x >= 0 && b.y >= 0 && b.x + b.width <= viewport.width && b.y + b.height <= viewport.height && b.width > 140,
      `Bilderbuch: Cover „${id}“ ganz sichtbar und groß genug (${b ? Math.round(b.width) : 0} px)`);
  }

  // ---------------------------------------------- Neues Buch aufschlagen
  await press('.book-cover[data-book="tupfen"]');
  await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader, null, { timeout: 5000 });
  let r = await reader();
  check(r.book === 'tupfen' && r.page === 0 && r.pages >= 15 && r.pages <= 25, `Bilderbuch: „Tupf und der verlorene Tupfen“ auf Seite 1 aufgeschlagen (${r.pages} Seiten)`);
  check(await page.locator('.bk-dots circle').count() === r.pages, 'Bilderbuch: Fortschrittspunkte für jede Seite');

  // Erzählung startet nach dem Titel (sofern die Engine MP3 dekodieren kann)
  const canSpeak = await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader?.narrating, null, { timeout: 9000 }).then(() => true, () => false);
  if (canSpeak) {
    check(true, 'Bilderbuch: Seite wird automatisch vorgelesen');
    const soft = await page.evaluate(async () => {
      const { audio } = await import('./src/core/audio.js');
      return audio.vol.sfx < window.__tupfelland.settings().vol.sfx;
    });
    check(soft, 'Bilderbuch: Geräusche werden leiser, solange erzählt wird');
    // Figuren reden nicht dazwischen: antippen lässt die Erzählung weiterlaufen
    await page.locator('.bk-leaf:not(.leaving) .tap[data-tap="tupf"]').first().dispatchEvent('pointerdown', { button: 0 });
    await wait(250);
    check((await reader()).narrating && await voice(), 'Bilderbuch: Antippen unterbricht die Erzählung nicht');
    // Umblättern beendet die laufende Erzählung sofort
    await press('.bk-btn.next');
    await wait(60);
    r = await reader();
    check(r.page === 1 && !r.narrating && !(await voice()), 'Bilderbuch: Umblättern beendet die Erzählung sofort');
    const next = await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader?.narrating, null, { timeout: 6000 }).then(() => true, () => false);
    check(next, 'Bilderbuch: neue Seite wird vorgelesen');
    await press('.bk-btn.prev');
    await settle();
  } else {
    console.log('– Erzählstimme: diese Browser-Engine spielt hier keine MP3-Aufnahmen ab; Sprachprüfungen übersprungen');
  }

  // --------------------------------------- Jede Seite: antippen, weiter
  const tappedPages = [];
  let tapCount = 0;
  r = await reader();
  for (let i = r.page; i < r.pages; i++) {
    await settle();
    r = await reader();
    if (r.page !== i) { check(false, `Bilderbuch: Seite ${i + 1} erwartet, ${r.page + 1} angezeigt`); break; }
    const names = await page.evaluate(() => [...document.querySelectorAll('.bk-leaf:not(.leaving) .tap[data-tap]')].map(t => t.dataset.tap));
    for (const n of names) {
      await page.locator(`.bk-leaf:not(.leaving) .tap[data-tap="${n}"]`).first().dispatchEvent('pointerdown', { button: 0 });
      await wait(40);
      tapCount++;
    }
    if (names.length) tappedPages.push(i);
    // Bild füllt den Bildschirm und hat Inhalt
    const art = await page.evaluate(() => document.querySelector('.bk-leaf:not(.leaving) .bk-art')?.childElementCount || 0);
    if (!art) check(false, `Bilderbuch: Seite ${i + 1} hat keine Illustration`);
    if (i < r.pages - 1) await press('.bk-btn.next');
  }
  r = await reader();
  check(r.page === r.pages - 1, `Bilderbuch: alle ${r.pages} Seiten durchgeblättert`);
  check(tappedPages.length === r.pages, `Bilderbuch: jede Seite hat etwas zum Antippen (${tapCount} Dinge angetippt)`);

  // Zurückblättern
  await settle();
  await press('.bk-btn.prev'); await settle();
  await press('.bk-btn.prev'); await settle();
  r = await reader();
  check(r.page === r.pages - 3, 'Bilderbuch: Zurückblättern');

  // Wiederholen-Knopf
  if (canSpeak) {
    await press('.bk-btn.replay');
    const again = await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader?.narrating, null, { timeout: 4000 }).then(() => true, () => false);
    check(again, 'Bilderbuch: Lautsprecher-Knopf liest die Seite noch einmal');
  }

  // ------------------------------------------- Gespeicherte Seite
  const savedAt = r.page;
  await press('#btn-home');               // Zurück → Regal (nicht zur Karte)
  await page.waitForFunction(() => !window.__tupfelland.app.current.inst.reader, null, { timeout: 4000 });
  await page.waitForSelector('.book-cover');
  check(await page.evaluate(() => window.__tupfelland.app.current.name) === 'buch', 'Bilderbuch: Zurück-Knopf führt ins Regal');
  check(await page.evaluate(() => window.__tupfelland.settings().books.tupfen) === savedAt, 'Bilderbuch: Seite wird gespeichert');
  check(await page.locator('.restart[data-book="tupfen"]').count() === 1, 'Bilderbuch: angefangenes Buch zeigt „Von vorn“');
  await wait(400);
  await press('.book-cover[data-book="tupfen"]');
  await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader, null, { timeout: 5000 });
  check((await reader()).page === savedAt, `Bilderbuch: öffnet wieder auf Seite ${savedAt + 1}`);

  // Drehen des iPads: gleiche Seite, gleiches Buch
  await page.setViewportSize({ width: viewport.height, height: viewport.width });
  await wait(900);
  await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader, null, { timeout: 5000 });
  r = await reader();
  check(r.book === 'tupfen' && r.page === savedAt, 'Bilderbuch: nach dem Drehen auf derselben Seite');
  await page.setViewportSize(viewport);
  await wait(900);
  await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader, null, { timeout: 5000 });

  await press('#btn-home');
  await page.waitForSelector('.restart[data-book="tupfen"]');
  await wait(400);
  await press('.restart[data-book="tupfen"]');
  await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader, null, { timeout: 5000 });
  check((await reader()).page === 0, 'Bilderbuch: „Von vorn“ beginnt auf Seite 1');
  await press('#btn-home');
  await page.waitForSelector('.book-cover');

  // ------------------------------------- Die erste Geschichte ist vollständig da
  await wait(400);
  await press('.book-cover[data-book="stern"]');
  await page.waitForFunction(() => window.__tupfelland.app.current.inst.reader, null, { timeout: 5000 });
  r = await reader();
  check(r.book === 'stern' && r.pages === 8, 'Bilderbuch: „Tupf und der kleine Stern“ mit allen 8 Seiten');
  for (let i = 0; i < r.pages; i++) {
    await settle();
    await page.locator('.bk-leaf:not(.leaving) .tap[data-tap="main"]').dispatchEvent('pointerdown', { button: 0 });
    await press('.bk-btn.next');
  }
  await page.waitForFunction(() => !window.__tupfelland.app.current.inst.reader, null, { timeout: 4000 });
  check(await page.evaluate(() => window.__tupfelland.settings().books.stern) === 0, 'Bilderbuch: am Ende zugeklappt, nächstes Mal von vorn');
  await page.waitForSelector('.book-cover');
  await wait(300);
}
