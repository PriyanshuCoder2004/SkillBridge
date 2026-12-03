import crypto from 'crypto';
import { env } from '../config/env.js';

export interface UploadSignatureResult {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

export class CloudinaryService {
  private static get cloudName(): string | undefined {
    return env.CLOUDINARY_CLOUD_NAME;
  }

  private static get apiKey(): string | undefined {
    return env.CLOUDINARY_API_KEY;
  }

  private static get apiSecret(): string | undefined {
    return env.CLOUDINARY_API_SECRET;
  }

  /**
   * Check whether live Cloudinary credentials are fully configured.
   */
  public static isConfigured(): boolean {
    return Boolean(this.cloudName && this.apiKey && this.apiSecret);
  }

  /**
   * Generates cryptographic upload signature for direct browser-to-Cloudinary authenticated upload.
   */
  public static generateUploadSignature(
    folder = 'skillbridge/documents',
    customParams: Record<string, string | number> = {}
  ): UploadSignatureResult {
    if (!this.isConfigured()) {
      throw new Error('Cloudinary credentials not configured on server.');
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign: Record<string, string | number> = {
      folder,
      timestamp,
      ...customParams,
    };

    // Sort alphabetically by parameter key
    const sortedKeys = Object.keys(paramsToSign).sort();
    const serializedParams = sortedKeys
      .map((key) => `${key}=${paramsToSign[key]}`)
      .join('&');

    // SHA-1 hash with apiSecret appended
    const stringToSign = `${serializedParams}${this.apiSecret}`;
    const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

    return {
      signature,
      timestamp,
      apiKey: this.apiKey!,
      cloudName: this.cloudName!,
      folder,
    };
  }

  /**
   * Generates a signed, short-lived delivery URL (15-minute TTL) for authorized candidate documents.
   * If format is provided and not already on publicId, it is appended.
   */
  public static generateSignedDeliveryUrl(
    publicId: string,
    fileFormat = 'pdf',
    expiresInSeconds = 900 // 15 minutes default
  ): string {
    if (!this.isConfigured()) {
      throw new Error('Cloudinary credentials not configured on server.');
    }

    const cleanPublicId = publicId.replace(/\.[^/.]+$/, '');
    const extension = fileFormat ? `.${fileFormat.toLowerCase()}` : '';
    const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;

    // Delivery path to sign:
    // Format: s--<signature>--/v1/<public_id>.<ext>
    // In Cloudinary, a signed download URL can also be generated using HMAC-SHA1
    const path = `${cleanPublicId}${extension}`;
    const stringToSign = `expires_at=${expiresAt}&public_id=${cleanPublicId}${this.apiSecret}`;
    const signature = crypto
      .createHash('sha1')
      .update(stringToSign)
      .digest('hex')
      .slice(0, 16);

    return `https://res.cloudinary.com/${this.cloudName}/raw/upload/fl_attachment/s--${signature}--/v1/${path}?expires_at=${expiresAt}`;
  }
}
