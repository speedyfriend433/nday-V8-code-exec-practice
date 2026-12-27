(async function(){
  for (var i=1;i<=300000;i++) clearTimeout(i);
  const EA = globalThis.EA, ab = globalThis.__foundAB;
  const raw = EA.addrof(ab) >>> 0;
  const len = 0x100000;
  const bounded = BigInt(len) << 29n;
  EA.write64(raw + 20, bounded); EA.write64(raw + 28, bounded);
  async function readAt(off, n) {
    const v = new Uint8Array(ab, off, n);
    const b = new Blob([v]);
    const buf = await b.arrayBuffer();
    return Array.from(new Uint8Array(buf));
  }
  const p103 = await readAt(0x6F034, 32);
  const p104 = await readAt(0xEF034, 32);
  const d = globalThis.__dyn || {};
  return JSON.stringify({cleared:true, abRaw:raw, abLen:ab.byteLength, bigFns: globalThis.__keepBigFns ? globalThis.__keepBigFns.length : -1, T: String(d.T), trusted: d.trusted ? d.trusted.toString(16) : null, chrome: d.chromeBase ? d.chromeBase.toString(16) : null, main: d.mainCage ? d.mainCage.toString(16) : null, p103, p104});
})()