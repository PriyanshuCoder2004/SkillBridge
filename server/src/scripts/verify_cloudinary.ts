import crypto from 'crypto';
import { env } from '../config/env.js';
import { CloudinaryService } from '../services/cloudinary.service.js';

async function verifyCloudinary() {
  console.log('Cloudinary configured:', CloudinaryService.isConfigured());
  console.log('Cloud name:', env.CLOUDINARY_CLOUD_NAME);
  console.log('Has API key:', Boolean(env.CLOUDINARY_API_KEY));
  console.log('Has API secret:', Boolean(env.CLOUDINARY_API_SECRET));

  if (!CloudinaryService.isConfigured()) {
    console.error('✗ CLOUDINARY_NOT_CONFIGURED');
    process.exit(1);
  }

  // 1. Test Admin Ping with Basic Auth (API key + secret)
  const authHeader =
    'Basic ' + Buffer.from(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`).toString('base64');
  const pingRes = await fetch(`https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/ping`, {
    headers: { Authorization: authHeader },
  });
  const pingJson: any = await pingRes.json().catch(() => ({}));
  console.log('Cloudinary Admin /ping:', pingRes.status, pingJson);

  // 2. Test signed upload using CloudinaryService.generateUploadSignature
  const sig = CloudinaryService.generateUploadSignature('skillbridge/healthcheck');
  const form = new FormData();
  const sampleBlob = new Blob(['SkillBridge Cloudinary Live Verification'], { type: 'text/plain' });
  form.append('file', sampleBlob, 'skillbridge_healthcheck.txt');
  form.append('folder', sig.folder);
  form.append('api_key', sig.apiKey);
  form.append('timestamp', sig.timestamp.toString());
  form.append('signature', sig.signature);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, {
    method: 'POST',
    body: form,
  });
  const uploadJson: any = await uploadRes.json().catch(() => ({}));
  if (!uploadRes.ok) {
    console.error('✗ CLOUDINARY_UPLOAD_FAILED:', uploadRes.status, uploadJson);
    process.exit(1);
  }

  console.log('✓ CLOUDINARY_UPLOAD_SUCCESS:', {
    public_id: uploadJson.public_id,
    resource_type: uploadJson.resource_type,
    bytes: uploadJson.bytes,
    hasSecureUrl: Boolean(uploadJson.secure_url),
  });

  // 3. Verify uploaded asset is reachable & clean it up via destroy API
  const destroyTs = Math.floor(Date.now() / 1000);
  const destroySigStr = `public_id=${uploadJson.public_id}&timestamp=${destroyTs}${env.CLOUDINARY_API_SECRET}`;
  const destroySig = crypto.createHash('sha1').update(destroySigStr).digest('hex');

  const destroyForm = new FormData();
  destroyForm.append('public_id', uploadJson.public_id);
  destroyForm.append('api_key', env.CLOUDINARY_API_KEY!);
  destroyForm.append('timestamp', destroyTs.toString());
  destroyForm.append('signature', destroySig);

  const destroyRes = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/${uploadJson.resource_type || 'raw'}/destroy`,
    { method: 'POST', body: destroyForm }
  );
  const destroyJson: any = await destroyRes.json().catch(() => ({}));
  console.log('Cloudinary cleanup /destroy:', destroyRes.status, destroyJson);
}

verifyCloudinary().catch((err) => {
  console.error('✗ VERIFY_CLOUDINARY_ERROR:', err);
  process.exit(1);
});
