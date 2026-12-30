import { Injectable, OnModuleInit } from "@nestjs/common";
import * as Minio from "minio";
import { ConfigService } from "@nestjs/config";
import { MINIO_ACCESS_KEY, MINIO_HOST, MINIO_SECRET_KEY, MINIO_BUCKET_NAME, MINIO_URL } from "../../../lib/env/index.js";
import {Express} from "express";
import { Multer } from "multer" ;
import { MulterUploadError } from "../../../domain/Errors/multerErrors.js";

 
@Injectable()
export class MinIoService implements OnModuleInit {
    private readonly minioClient: Minio.Client;
    private readonly bucketName: string

    constructor() {
        this.minioClient = new Minio.Client({
            endPoint: MINIO_HOST,
            port: 9000,
            useSSL:false,
            accessKey: MINIO_ACCESS_KEY,
            secretKey: MINIO_SECRET_KEY
        })

        this.bucketName = MINIO_BUCKET_NAME;
    }

    async onModuleInit() {
        const bucketExists = await this.minioClient.bucketExists(this.bucketName);
        if (!bucketExists) {
            await this.minioClient.makeBucket(this.bucketName, "us-east-1");
            try{
                console.log(`Bucket ${this.bucketName} created successfully.`);
            }catch(err){
                console.error(`Error creating bucket ${this.bucketName}:`, err);
            }
        } else {
            console.log(`Bucket ${this.bucketName} already exists.`);
        }
    }


    async upload(
        file:Express.Multer.File,
        objectName: string,
        metadata?: Record<string, unknown>,
    ):Promise<string>{
        const promissedObjectInfo = await this.minioClient.putObject(
            this.bucketName,
            objectName,
            file.buffer,
            file.size,
            {
                "Content-Type":file.mimetype
            }
        )

        if(!promissedObjectInfo){
            throw new MulterUploadError(objectName,String(file.size),file.mimetype)
        }

        //Gives back something cool
        return promissedObjectInfo.etag
    }

    async uploadJson(objectName: string, data: unknown): Promise<string> {
        const buffer = Buffer.from(JSON.stringify(data), "utf-8");
        const objectInfo = await this.minioClient.putObject(
            this.bucketName,
            objectName,
            buffer,
            buffer.length,
            {
                "Content-Type": "application/json"
            }
        );

        if (!objectInfo) {
            throw new MulterUploadError(objectName, String(buffer.length), "application/json");
        }

        return `${MINIO_URL.replace(/\/$/, "")}/${this.bucketName}/${objectName}`;
    }

    async downloadJsonFromUrl(objectUrl: string): Promise<unknown> {
        const objectPath = new URL(objectUrl).pathname;
        const bucketPrefix = `/${this.bucketName}/`;

        if (!objectPath.startsWith(bucketPrefix)) {
            throw new Error("The MinIO object URL does not belong to the configured bucket");
        }

        const objectName = decodeURIComponent(objectPath.slice(bucketPrefix.length));
        const objectStream = await this.minioClient.getObject(this.bucketName, objectName);
        const chunks: Buffer[] = [];

        for await (const chunk of objectStream) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }

        return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
    }
}