import type { IncomingMessage, ServerResponse } from 'node:http';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { afterEach, describe, expect, it } from 'vitest';
import { createStaticPreviewHandler, resolveSafePreviewPath } from '../scripts/preview-static';

const tempRoots: string[] = [];

async function createPreviewFixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), 'elexvx-preview-static-'));
  tempRoots.push(root);
  await mkdir(path.join(root, 'contact'), { recursive: true });
  await mkdir(path.join(root, 'en', '404'), { recursive: true });
  await writeFile(path.join(root, 'contact', 'index.html'), '<main><h1>Contact</h1></main>', 'utf8');
  await writeFile(path.join(root, '404.html'), '<main><h1>未找到页面</h1></main>', 'utf8');
  await writeFile(path.join(root, 'en', '404', 'index.html'), '<main><h1>Page not found</h1></main>', 'utf8');
  return root;
}

async function invokeHandler(
  handler: ReturnType<typeof createStaticPreviewHandler>,
  url: string,
  method = 'GET'
): Promise<{ status: number; headers: Record<string, string>; body: string }> {
  const responseStream = new PassThrough();
  const chunks: Buffer[] = [];
  let status = 200;
  const headers: Record<string, string> = {};

  responseStream.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)));

  const res = Object.assign(responseStream, {
    headersSent: false,
    writeHead(statusCode: number, rawHeaders?: Record<string, string>) {
      status = statusCode;
      this.headersSent = true;
      for (const [key, value] of Object.entries(rawHeaders ?? {})) {
        headers[key.toLowerCase()] = value;
      }
      return this;
    },
  }) as unknown as ServerResponse;

  const done = new Promise<void>((resolve, reject) => {
    responseStream.once('finish', () => resolve());
    responseStream.once('close', () => resolve());
    responseStream.once('error', reject);
  });

  handler({ url, method } as IncomingMessage, res);
  await done;

  return {
    status,
    headers,
    body: Buffer.concat(chunks).toString('utf8'),
  };
}

afterEach(async () => {
  await Promise.all(tempRoots.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe('preview-static security and streaming boundaries', () => {
  it('blocks malformed percent-encoding, null bytes, and directory traversal in resolveSafePreviewPath', async () => {
    const root = await createPreviewFixture();
    expect(resolveSafePreviewPath(root, '/%E0%A4%A')).toBeNull();
    expect(resolveSafePreviewPath(root, '/contact/index.html%00.png')).toBeNull();
    expect(resolveSafePreviewPath(root, '/../package.json')).toBeNull();
    expect(resolveSafePreviewPath(root, '/%2e%2e/package.json')).toBeNull();
    expect(resolveSafePreviewPath(root, '/contact/index.html')).toBe(path.join(root, 'contact', 'index.html'));
  });

  it('serves 200 content, localized 404 on malformed or traversal URLs, empty HEAD bodies, and 405 on POST', async () => {
    const root = await createPreviewFixture();
    const handler = createStaticPreviewHandler(root);

    const ok = await invokeHandler(handler, '/contact/');
    expect(ok.status).toBe(200);
    expect(ok.headers['content-type']).toContain('text/html');
    expect(ok.body).toBe('<main><h1>Contact</h1></main>');

    const malformedZh = await invokeHandler(handler, '/%E0%A4%A');
    expect(malformedZh.status).toBe(404);
    expect(malformedZh.body).toBe('<main><h1>未找到页面</h1></main>');

    const malformedEn = await invokeHandler(handler, '/en/%E0%A4%A');
    expect(malformedEn.status).toBe(404);
    expect(malformedEn.body).toBe('<main><h1>Page not found</h1></main>');

    const traversal = await invokeHandler(handler, '/%2e%2e/package.json');
    expect(traversal.status).toBe(404);

    const headMissing = await invokeHandler(handler, '/en/missing/', 'HEAD');
    expect(headMissing.status).toBe(404);
    expect(headMissing.body).toBe('');

    const post = await invokeHandler(handler, '/contact/', 'POST');
    expect(post.status).toBe(405);
    expect(post.headers.allow).toBe('GET, HEAD');
  });
});
