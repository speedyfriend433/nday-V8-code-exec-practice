import fs from 'node:fs';
const wsUrl = process.argv[2];
let expr = process.argv[3];
if (!wsUrl || !expr) { console.error('usage: node cdp_eval120.mjs <ws-url> <expr-or-@file>'); process.exit(2); }
if (expr.startsWith('@')) expr = fs.readFileSync(expr.slice(1), 'utf8');
const ws = new WebSocket(wsUrl);
let done = false;
const timer = setTimeout(() => { if (!done) { console.error('CDP_TIMEOUT'); process.exit(3); } }, 120000);
ws.onopen = () => {
  ws.send(JSON.stringify({id: 1, method: 'Runtime.evaluate', params: {expression: expr, returnByValue: true, awaitPromise: true, userGesture: true}}));
};
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id === 1) {
    done = true; clearTimeout(timer);
    console.log(JSON.stringify(msg));
    ws.close(); process.exit(0);
  }
};
ws.onerror = (e) => { console.error('WS_ERROR ' + String(e)); process.exit(4); };
