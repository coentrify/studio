// Serves the page on this machine alone.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { DIRECTOR, json, respond } from './web.mjs';

const LOCAL = '127.0.0.1';

function requestOf({ method, url, headers }, body) {
  const hasBody = method !== 'GET' && method !== 'HEAD';
  return new Request(new URL(url, `http://${headers.host}`), { method, headers: Object.entries(headers).filter(([, value]) => typeof value === 'string'), ...(hasBody ? { body: Readable.toWeb(body), duplex: 'half' } : {}) });
}

async function answer(incoming, outgoing, port, options) {
  // A page elsewhere can point a name of its own at this machine, so only the machine's own names are answered.
  const isOwn = [`localhost:${port}`, `${LOCAL}:${port}`].includes(incoming.headers.host);
  const response = isOwn ? await respond(requestOf(incoming, incoming), { ...options, role: DIRECTOR }) : json({ error: 'the feed answers on localhost alone' }, 403);
  outgoing.writeHead(response.status, Object.fromEntries(response.headers));
  if (response.body === null) {
    outgoing.end();
  } else {
    await pipeline(Readable.fromWeb(response.body), outgoing);
  }
}

export function serve({ store, pagePath, port, onError }) {
  const page = () => readFileSync(pagePath, 'utf8');
  const server = createServer((incoming, outgoing) => {
    answer(incoming, outgoing, server.address().port, { store, page }).catch(() => {
      // A player that leaves in the middle of a clip ends its request, and anything else is an error of the call.
      if (!outgoing.headersSent) {
        outgoing.writeHead(500);
      }
      outgoing.end();
    });
  });
  server.on('error', onError);
  server.listen(port, LOCAL, () => console.log(`studio: http://localhost:${server.address().port}`));
}
