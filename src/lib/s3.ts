import {
    DeleteObjectsCommand,
    GetObjectCommand,
    PutObjectCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import env from "../../config/env.ts";

function getS3Config() {
    if (!env.AWS_REGION || !env.S3_BUCKET_NAME) {
        throw new Error("Missing S3 configuration: AWS_REGION and S3_BUCKET_NAME must be set in .env");
    }

    return {
        region: env.AWS_REGION,
        bucket: env.S3_BUCKET_NAME,
    };
}

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
    if (s3Client) return s3Client;

    const { region } = getS3Config();
    const hasExplicitCredentials = Boolean(env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY);

    s3Client = new S3Client({
        region,
        ...(env.S3_ENDPOINT ? { endpoint: env.S3_ENDPOINT } : {}),
        ...(hasExplicitCredentials
            ? {
                credentials: {
                    accessKeyId: env.AWS_ACCESS_KEY_ID!,
                    secretAccessKey: env.AWS_SECRET_ACCESS_KEY!,
                },
            }
            : {}),
    });

    return s3Client;
}

export async function uploadToS3(file: Express.Multer.File, folder = "articles"): Promise<string> {
    const { bucket } = getS3Config();
    const client = getS3Client();

    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `${folder}/${randomUUID()}-${safeName}`;
    const body = file.path ? fs.createReadStream(file.path) : file.buffer;

    await client.send(
        new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: body,
            ContentType: file.mimetype,
        }),
    );

    return key;
}

export async function getMediaUrl(key: string): Promise<string> {
    if (env.S3_PUBLIC_URL) {
        const baseUrl = env.S3_PUBLIC_URL.replace(/\/+$/, "");
        return `${baseUrl}/${key}`;
    }

    const { bucket } = getS3Config();
    const client = getS3Client();

    return getSignedUrl(
        client,
        new GetObjectCommand({
            Bucket: bucket,
            Key: key,
        }),
        { expiresIn: 3600 },
    );
}

export async function deleteFromS3(keys: string[]): Promise<void> {
    if (keys.length === 0) return;

    const { bucket } = getS3Config();
    const client = getS3Client();

    await client.send(
        new DeleteObjectsCommand({
            Bucket: bucket,
            Delete: {
                Objects: keys.map((Key) => ({ Key })),
            },
        }),
    );
}
