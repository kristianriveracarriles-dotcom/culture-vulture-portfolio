import {
  decodeFont,
  decodeImage,
  FileAsset,
  FontAsset,
  ImageAsset,
} from "@rive-app/react-webgl2";

const ASSET_PATH = "/assets/rive/";

type DecodedImage = Awaited<ReturnType<typeof decodeImage>>;
type DecodedFont = Awaited<ReturnType<typeof decodeFont>>;

const imageCache = new Map<string, Promise<DecodedImage | null>>();
const fontCache = new Map<string, Promise<DecodedFont | null>>();

const fetchAndDecodeAsset = <T>(
  url: string,
  cache: Map<string, Promise<T | null>>,
  assetType: string,
  decodeFn: (bytes: Uint8Array) => Promise<T>,
  applyFn: (decoded: T) => void
): void => {
  if (!cache.has(url)) {
    const promise = fetch(url, { cache: "force-cache" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const bytes = new Uint8Array(await res.arrayBuffer());
        return await decodeFn(bytes);
      })
      .catch((error) => {
        console.error(`Error in fetching rive ${assetType} asset: ${url}`, error);
        cache.delete(url);
        return null;
      });
    cache.set(url, promise);
  }

  cache.get(url)!.then((decoded) => {
    if (decoded) {
      applyFn(decoded);
    }
  });
};

/**
 * Sanitizes Rive asset filenames to prevent path traversal and URL manipulation.
 * Iteratively decodes URI sequences, strips control chars, separators, and query/hash
 * delimiters, and removes all '..' segments.
 */
export const sanitizeAssetName = (name: string): string => {
  if (!name) return "";
  let sanitized = name;
  try {
    let prev = "";
    while (sanitized !== prev && sanitized.includes("%")) {
      prev = sanitized;
      sanitized = decodeURIComponent(sanitized);
    }
  } catch {
    // Keep current string if percent-encoding is malformed
  }
  // Strip null bytes and ASCII control characters
  // eslint-disable-next-line no-control-regex
  sanitized = sanitized.replace(/[\x00-\x1f\x7f]/g, "");
  // Strip path separators, query strings, and hash delimiters
  sanitized = sanitized.replace(/[/\\?#]/g, "");
  // Iteratively remove '..' sequences so nested patterns like '....//' cannot survive
  while (sanitized.includes("..")) {
    sanitized = sanitized.replace(/\.\./g, "");
  }
  return sanitized;
};

const setImageAsset = (asset: ImageAsset): void => {
  const safeName = sanitizeAssetName(asset.name);
  const url = `${ASSET_PATH}${safeName}`;
  fetchAndDecodeAsset(
    url,
    imageCache,
    "image",
    decodeImage,
    (image) => asset.setRenderImage(image)
  );
};

const setFontAsset = (asset: FontAsset): void => {
  const safeName = sanitizeAssetName(asset.name);
  const url = `${ASSET_PATH}${safeName}.ttf`;
  fetchAndDecodeAsset(
    url,
    fontCache,
    "font",
    decodeFont,
    (font) => asset.setFont(font as unknown as Parameters<FontAsset["setFont"]>[0])
  );
};

export const riveAssetLoaderHandler = (
  asset: FileAsset,
  bytes: Uint8Array
): boolean => {
  if (asset.isImage && bytes.length === 0) {
    setImageAsset(asset as ImageAsset);
    return true;
  }
  if (asset.isFont && bytes.length === 0) {
    setFontAsset(asset as FontAsset);
    return true;
  }
  return false;
};
