import { readdir, readFile, stat, unlink } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { decodeXmlEntities } from '../src/content/html-entities.mjs';
import { assertHumiteEmbargo, humiteAssetPaths, humiteScenePath, isHumitePublicBuild } from './humite-export.mjs';

// Prune only the generated deployment output; source images under public/ stay untouched.
const root = resolve('dist');
const manifest = JSON.parse(await readFile('src/data/image-manifest.json', 'utf8'));
const referencedAssets = new Set();
const documentExtensions = new Set(['.html', '.css', '.svg']);
const maxOutputBytes = 160 * 1024 * 1024;
const prelaunch = !isHumitePublicBuild();

const toLocalPath = (value, basePath) => {
  const trimmed = decodeXmlEntities(value.trim());
  if (!trimmed || /^(?:data:|blob:|javascript:|mailto:|tel:|#)/i.test(trimmed)) return undefined;

  let url;
  try {
    url = new URL(trimmed, new URL(basePath, 'https://local.invalid'));
  } catch {
    return undefined;
  }

  if (
    url.origin !== 'https://local.invalid' &&
    !url.hostname.endsWith('.elexvx.com') &&
    url.hostname !== 'elexvx.com'
  ) {
    return undefined;
  }

  try {
    return decodeURIComponent(url.pathname);
  } catch {
    return url.pathname;
  }
};

const recordUrlList = (value, basePath) => {
  for (const candidate of value.split(',')) {
    const url = candidate.trim().split(/\s+/, 1)[0];
    const localPath = toLocalPath(url, basePath);
    if (localPath) referencedAssets.add(localPath);
  }
};

const collectReferences = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      await collectReferences(file);
      continue;
    }

    const extension = entry.name.slice(entry.name.lastIndexOf('.'));
    if (!documentExtensions.has(extension.toLowerCase())) continue;

    const text = await readFile(file, 'utf8');
    const relativeFile = relative(root, file).split(sep).join('/');
    const basePath =
      entry.name === 'index.html' && extension.toLowerCase() === '.html'
        ? `/${relativeFile.slice(0, -'index.html'.length)}`
        : `/${relativeFile}`;
    for (const match of text.matchAll(
      /(?<![a-zA-Z0-9_-])(?:src|srcset|imagesrcset|href|xlink:href|content|poster|data-src|data-background)\s*=\s*(["'])(.*?)\1/gi
    )) {
      recordUrlList(match[2], basePath);
    }
    for (const match of text.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/gi)) {
      const localPath = toLocalPath(match[2], basePath);
      if (localPath) referencedAssets.add(localPath);
    }
  }
};

const safeOutputPath = (urlPath) => {
  if (!urlPath.startsWith('/')) throw new Error(`Expected an absolute public URL path, received: ${urlPath}`);
  const file = resolve(root, `.${urlPath}`);
  if (!file.startsWith(`${root}${sep}`)) throw new Error(`Asset path escapes the deployment output: ${urlPath}`);
  return file;
};

const removeFile = async (urlPath) => {
  const file = safeOutputPath(urlPath);
  try {
    await unlink(file);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
};

const countOutputBytes = async (directory) => {
  let bytes = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = resolve(directory, entry.name);
    if (entry.isDirectory()) bytes += await countOutputBytes(file);
    else bytes += (await stat(file)).size;
  }
  return bytes;
};

await collectReferences(root);

let removedImages = 0;
let removedImageBytes = 0;
let retainedReferencedImages = 0;

for (const [sourceUrl, image] of Object.entries(manifest)) {
  if (prelaunch && humiteAssetPaths.includes(sourceUrl)) continue;
  const sourceFile = safeOutputPath(sourceUrl);
  const sourceStat = await stat(sourceFile).catch((error) => {
    if (error.code === 'ENOENT') throw new Error(`Expected exported source image is missing: ${sourceUrl}`);
    throw error;
  });

  if (!Array.isArray(image.variants)) {
    throw new Error(`Responsive image has invalid variants: ${sourceUrl}`);
  }
  if (image.variants.length === 0) {
    continue;
  }

  for (const variant of image.variants) {
    const variantFile = safeOutputPath(variant.src);
    await stat(variantFile).catch((error) => {
      if (error.code === 'ENOENT')
        throw new Error(`Exported responsive image is missing: ${variant.src} (${sourceUrl})`);
      throw error;
    });
  }

  // The 3D runtime loads its original textures by filename from JavaScript.
  if (sourceUrl.startsWith(`${humiteScenePath}/`)) continue;

  if (referencedAssets.has(sourceUrl)) {
    retainedReferencedImages++;
    continue;
  }

  if (await removeFile(sourceUrl)) {
    removedImages++;
    removedImageBytes += sourceStat.size;
  }
}

const unusedFullFont = '/fonts/source-han-sans/SourceHanSansCN-VF.woff2';
const removedFullFont = !referencedAssets.has(unusedFullFont) && (await removeFile(unusedFullFont));

const removeFinderMetadata = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = resolve(directory, entry.name);
    if (entry.isDirectory()) await removeFinderMetadata(file);
    else if (entry.name === '.DS_Store') await unlink(file);
  }
};
await removeFinderMetadata(root);

if (prelaunch) await assertHumiteEmbargo(root);

const outputBytes = await countOutputBytes(root);
const formatMiB = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;

console.log(
  `Deployment output: removed ${removedImages} duplicate source images (${formatMiB(removedImageBytes)}), ` +
    `kept ${retainedReferencedImages} images referenced by HTML/CSS metadata, ` +
    `${removedFullFont ? 'removed the unused 7.4 MiB source font, ' : ''}` +
    `final size ${formatMiB(outputBytes)} (budget ${formatMiB(maxOutputBytes)}).`
);

if (outputBytes > maxOutputBytes) {
  throw new Error(
    `Deployment output exceeds the ${formatMiB(maxOutputBytes)} Hobby storage budget. ` +
      `Reduce or externalize assets before publishing.`
  );
}
