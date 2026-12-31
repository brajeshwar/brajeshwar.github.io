// Cloudflare Pages runs this for /static/video/*, and /static/audio/* borrows
// it. Every other file is served without a script.
//
// Safari plays media only from a server that answers a Range request with
// `206 Partial Content`. Pages answers `200` with the whole file, so this cuts
// the part that was asked for.

// Reads `bytes=0-99`, `bytes=100-`, and `bytes=-500`. Anything else is null,
// and the whole file is a correct answer to it.
function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? '');
  if (!match || (!match[1] && !match[2])) return null;
  const [, first, last] = match;
  if (!first) return { start: Math.max(size - Number(last), 0), end: size - 1 };
  return { start: Number(first), end: last ? Math.min(Number(last), size - 1) : size - 1 };
}

export async function onRequest({ request, next }) {
  const full = await next();
  if (full.status !== 200) return full;

  const headers = new Headers(full.headers);
  headers.set('Accept-Ranges', 'bytes');
  if (request.method !== 'GET' || !request.headers.has('Range')) {
    return new Response(full.body, { status: 200, headers });
  }

  const file = await full.arrayBuffer();
  const range = parseRange(request.headers.get('Range'), file.byteLength);
  if (!range) return new Response(file, { status: 200, headers });

  if (range.start > range.end) {
    headers.set('Content-Range', `bytes */${file.byteLength}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }

  const part = file.slice(range.start, range.end + 1);
  headers.set('Content-Range', `bytes ${range.start}-${range.end}/${file.byteLength}`);
  headers.set('Content-Length', String(part.byteLength));
  return new Response(part, { status: 206, headers });
}
