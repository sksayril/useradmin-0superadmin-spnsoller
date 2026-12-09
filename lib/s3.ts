import crypto from "crypto";
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

export function getS3Config() {
  const region = process.env.AWS_REGION || "us-east-1";
  const bucket = process.env.AWS_S3_BUCKET || "";
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID || "";
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || "";

  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error("AWS S3 credentials are not configured in environment.");
  }

  return { region, bucket, accessKeyId, secretAccessKey };
}

let cachedClient: S3Client | null = null;

function getS3Client(): S3Client {
  if (cachedClient) return cachedClient;
  const { region, accessKeyId, secretAccessKey } = getS3Config();
  cachedClient = new S3Client({
    region,
    credentials: { accessKeyId, secretAccessKey },
  });
  return cachedClient;
}

/** Uploads a file buffer to AWS S3 under spn-solar/<folder>/ and returns key + URLs. */
export async function uploadBufferToS3(input: {
  buffer: Buffer;
  contentType: string;
  folder: string;
  originalName: string;
}): Promise<{ key: string; s3Url: string; viewUrl: string }> {
  const { bucket, region } = getS3Config();
  const safeFolder = input.folder.replace(/[^a-zA-Z0-9_-]/g, "") || "kyc";
  const safeName =
    input.originalName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "file";
  const suffix = crypto.randomBytes(6).toString("hex");
  const key = `spn-solar/${safeFolder}/${Date.now()}-${suffix}-${safeName}`;

  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: input.buffer,
      ContentType: input.contentType,
    })
  );

  const s3Url = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
  const viewUrl = s3Url;
  return { key, s3Url, viewUrl };
}

/** Downloads an object from S3 for authenticated/safe preview streaming. */
export async function getObjectFromS3(key: string) {
  const { bucket } = getS3Config();
  const client = getS3Client();
  return client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );
}
