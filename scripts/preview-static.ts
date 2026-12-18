import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, isAbsolute, join, normalize, relative, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { pathToFileURL } from 'node:url';

const contentTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

const parseRequestPathname = (rawUrl = '/'): string | null => {
  try {
    if (/^https?:\/\//i.test(rawUrl)) {
      return new URL(rawUrl).pathname;
    }
    const normalizedStart = rawUrl.startsWith('/') ? rawUrl.replace(/^\/+/, '/') : `/${rawUrl}`;
    return new URL(normalizedStart, 'http://127.0.0.1').pathname;
  } catch {
    return null;
  }
};

export const resolveSafePreviewPath = (distRoot: string, pathname: string): string | null => {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (decoded.includes('\0') || decoded.split(/[\\/]/).includes('..')) {
    return null;
  }

  const candidate = resolve(distRoot, `.${normalize(decoded)}`);
  const fromRoot = relative(distRoot, candidate);
  if (isAbsolute(fromRoot) || fromRoot === '..' || fromRoot.startsWith(`..${sep}`)) {
    return null;
  }
  return candidate;
};

const findPreviewFile = (distRoot: string, pathname: string): string | null => {
  const target = resolveSafePreviewPath(distRoot, pathname);
  if (!target) return null;

  const candidates = [target, join(target, 'index.html'), pathname.endsWith('/') ? null : `${target}.html`].filter(
    (candidate): candidate is string => Boolean(candidate)
  );

  return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null;
};

export function createStaticPreviewHandler(root = resolve(process.cwd(), 'dist')) {
  const distRoot = resolve(root);
  const chineseNotFoundFile = join(distRoot, '404.html');
  const englishNotFoundFile = join(distRoot, 'en', '404', 'index.html');

  return (request: IncomingMessage, response: ServerResponse) => {
    void (async () => {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, {
          Allow: 'GET, HEAD',
          'Content-Type': 'text/plain; charset=utf-8',
        });
        response.end('Method Not Allowed');
        return;
      }

      const pathname = parseRequestPathname(request.url);
      const matchedFile = pathname ? findPreviewFile(distRoot, pathname) : null;
      const isNotFound = !matchedFile || matchedFile === chineseNotFoundFile || matchedFile === englishNotFoundFile;
      const fallbackPathname = pathname ?? request.url ?? '/';
      const file = matchedFile ?? (/^\/en(?:\/|$)/.test(fallbackPathname) ? englishNotFoundFile : chineseNotFoundFile);

      if (!existsSync(file) || !statSync(file).isFile()) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end(request.method === 'HEAD' ? undefined : 'Not found');
        return;
      }

      response.writeHead(isNotFound ? 404 : 200, {
        'Cache-Control': 'no-cache',
        'Content-Type': contentTypes[extname(file).toLowerCase()] ?? 'application/octet-stream',
      });

      if (request.method === 'HEAD') {
        response.end();
        return;
      }

      await pipeline(createReadStream(file), response);
    })().catch((error: unknown) => {
      if ((error as NodeJS.ErrnoException)?.code === 'ERR_STREAM_PREMATURE_CLOSE') return;
      if (!response.headersSent) {
        response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      if (!response.writableEnded) {
        response.end('Internal Server Error');
      }
    });
  };
}

export function createStaticPreviewServer(root = resolve(process.cwd(), 'dist')): Server {
  return createServer(createStaticPreviewHandler(root));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT ?? 4174);
  const server = createStaticPreviewServer();
  server.listen(port, '127.0.0.1', () => {
    const address = server.address();
    console.log(
      `Static export preview: http://127.0.0.1:${address && typeof address === 'object' ? address.port : port}`
    );
  });
}
