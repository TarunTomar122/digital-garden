// Run the cursor room alongside Next so both share the service's resource limits.
const { randomUUID } = require('node:crypto');
const http = require('node:http');
const { WebSocket, WebSocketServer } = require('ws');

const room = new WebSocketServer({ noServer: true, maxPayload: 512, perMessageDeflate: false });
const listener = http.createServer((_req, res) => res.writeHead(404).end());
listener.on('upgrade', (req, socket, head) => {
  if (req.url.split('?')[0] !== '/parties/main/global' ||
      req.headers.origin !== 'https://www.tarat.space' || room.clients.size >= 48) {
    socket.destroy();
    return;
  }
  room.handleUpgrade(req, socket, head, peer => room.emit('connection', peer));
});

function broadcast(sender, message) {
  const frame = JSON.stringify(message);
  for (const peer of room.clients) {
    if (peer !== sender && peer.readyState === WebSocket.OPEN && peer.bufferedAmount < 8192) peer.send(frame);
  }
}

room.on('connection', peer => {
  const id = randomUUID();
  let last = -Infinity;
  peer.alive = true;
  peer.on('error', () => peer.terminate());
  peer.on('pong', () => { peer.alive = true; });
  peer.on('message', (raw, binary) => {
    const now = performance.now();
    if (binary || now - last < 65) return;
    last = now;
    let value;
    try { value = JSON.parse(raw.toString()); } catch { return; }
    if (value?.t === 'cursor' && [value.x, value.y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)) {
      broadcast(peer, { t: 'cursor', id, x: value.x, y: value.y });
    }
  });
  peer.on('close', () => broadcast(peer, { t: 'leave', id }));
});
setInterval(() => {
  for (const peer of room.clients) {
    if (!peer.alive) peer.terminate();
    else {
      peer.alive = false;
      peer.ping();
    }
  }
}, 30000).unref();

listener.listen(3829, '127.0.0.1');
require('../server.js');
