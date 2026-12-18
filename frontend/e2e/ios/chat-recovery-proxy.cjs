// [Input] Simulator-only Next worker and the embedded qualification ASGI origin.
// [Output] Forward fixture API calls to the original Chat route handlers.
// [Pos] Test-only substitute for BFF credentials. Next continues to serve original editor assets.
const http = require('node:http');
const emit = http.Server.prototype.emit;
http.Server.prototype.emit = function(event, ...args) {
  if(event !== 'request') return emit.call(this, event, ...args);
  const [request, response] = args;
  if(!request.url.startsWith('/api/') && request.url !== '/auth/session') {
    return emit.call(this, event, ...args);
  }
  const origin = new URL(process.env.INK_BACKEND_INTERNAL_URL);
  if(origin.hostname !== '127.0.0.1') throw new Error('Fixture requires embedded ASGI');
  const upstream = http.request(new URL(request.url, origin), {
    headers: request.headers,
    method: request.method,
  }, incoming => {
    response.writeHead(incoming.statusCode, incoming.headers);
    incoming.pipe(response);
    response.on('close', () => incoming.destroy());
  });
  response.on('close', () => upstream.destroy());
  upstream.on('error', () => response.destroy());
  request.pipe(upstream);
  return true;
};
