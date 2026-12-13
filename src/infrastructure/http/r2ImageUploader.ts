import type { ImageReader, ImageUploadScope } from '../../features/admin/ports';
import { ApiError, AppError, isAbortError } from '../../shared/errors';
import { logger } from '../logger';
import { presignedUploadDecoder } from './adminApiDecoders';
import type { HttpClient } from './httpClient';

const MAX_UPLOAD_BYTES = 5 * 1_024 * 1_024;
const UPLOAD_TIMEOUT_MS = 30_000;
const ALLOWED_MIME_TYPES = new Set(['image/webp', 'image/jpeg', 'image/png']);
const MEDIA_KEY_PATTERN = /\/(media\/(?:products|instagram)\/[a-zA-Z0-9._-]+)$/;
const R2_UPLOAD_ERROR_MESSAGE =
  'Não foi possível enviar a foto agora. Tente novamente em instantes ou avise quem cuida do site.';

export class R2KeyRegistry {
  private readonly keysByUrl = new Map<string, string>();

  remember(publicUrl: string, r2Key: string): void {
    this.keysByUrl.set(publicUrl, r2Key);
  }

  rememberMany(entries: Readonly<Record<string, string>>): void {
    for (const [url, key] of Object.entries(entries)) {
      this.keysByUrl.set(url, key);
    }
  }

  resolve(photoUrl: string): string | null {
    const known = this.keysByUrl.get(photoUrl);
    if (known !== undefined) return known;
    if (photoUrl.startsWith('media/')) return photoUrl;
    const match = MEDIA_KEY_PATTERN.exec(photoUrl);
    return match?.[1] ?? null;
  }
}

async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function resolveMimeType(file: File): string {
  if (ALLOWED_MIME_TYPES.has(file.type)) return file.type;
  throw new AppError('validation_failed', 'Envie uma imagem em formato JPG, PNG ou WEBP.');
}

async function uploadToPresignedUrl(
  uploadUrl: string,
  requiredHeaders: Readonly<Record<string, string>>,
  bytes: ArrayBuffer,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(uploadUrl, {
      method: 'PUT',
      headers: requiredHeaders,
      body: bytes,
      signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
    });
  } catch (error: unknown) {
    if (isAbortError(error)) throw error;
    logger.warn('r2_presigned_put_network_failed', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
      hint: 'Check R2 bucket CORS configuration and network connectivity.',
    });
    throw new AppError('network_failed', R2_UPLOAD_ERROR_MESSAGE, { cause: error });
  }
  if (!response.ok) {
    logger.warn('r2_presigned_put_failed', {
      status: response.status,
      hint: 'Check R2 bucket CORS configuration and presigned PUT URL.',
    });
    throw new ApiError(response.status, 'R2_UPLOAD_FAILED', R2_UPLOAD_ERROR_MESSAGE);
  }
}

export function createR2ImageUploader(http: HttpClient, registry: R2KeyRegistry): ImageReader {
  return {
    async read(file: File, scope: ImageUploadScope = 'products'): Promise<string> {
      const contentType = resolveMimeType(file);
      if (file.size < 1 || file.size > MAX_UPLOAD_BYTES) {
        throw new AppError('validation_failed', 'A imagem precisa ter até 5 MB.');
      }

      const bytes = await file.arrayBuffer();
      const contentSha256Hex = await sha256Hex(bytes);

      const presigned = await http.requestJson('/admin/uploads/presign', presignedUploadDecoder, {
        method: 'POST',
        body: {
          scope,
          contentType,
          contentLength: bytes.byteLength,
          contentSha256Hex,
        },
      });

      await uploadToPresignedUrl(presigned.uploadUrl, presigned.requiredHeaders, bytes);
      registry.remember(presigned.publicUrl, presigned.r2Key);
      return presigned.publicUrl;
    },
  };
}
