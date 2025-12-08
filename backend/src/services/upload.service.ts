import { S3Client, PutObjectCommand, DeleteObjectCommand, CreateBucketCommand, HeadBucketCommand, PutBucketPolicyCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

/**
 * Upload Service for MinIO (S3-compatible storage)
 * Handles image uploads, presigned URLs, and file management
 */
export class UploadService {
  private s3Client: S3Client
  private bucket: string
  private endpoint: string
  private port: string

  constructor() {
    this.endpoint = process.env.MINIO_ENDPOINT || 'localhost'
    this.port = process.env.MINIO_PORT || '9000'
    this.bucket = process.env.MINIO_BUCKET || 'photowite'

    const accessKeyId = process.env.MINIO_ACCESS_KEY || 'minioadmin'
    const secretAccessKey = process.env.MINIO_SECRET_KEY || 'minioadmin'
    const useSSL = process.env.MINIO_USE_SSL === 'true'

    // Initialize S3 Client for MinIO
    this.s3Client = new S3Client({
      endpoint: `http${useSSL ? 's' : ''}://${this.endpoint}:${this.port}`,
      region: 'us-east-1', // MinIO doesn't use regions, but SDK requires it
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      forcePathStyle: true, // Required for MinIO
    })

    // Initialize bucket on startup
    this.initializeBucket()
  }

  /**
   * Create bucket if it doesn't exist and set public read policy
   */
  private async initializeBucket(): Promise<void> {
    try {
      // Check if bucket exists
      await this.s3Client.send(new HeadBucketCommand({ Bucket: this.bucket }))
      console.log(`✅ MinIO bucket "${this.bucket}" exists`)
    } catch (error: any) {
      if (error.name === 'NotFound') {
        // Bucket doesn't exist, create it
        try {
          await this.s3Client.send(new CreateBucketCommand({ Bucket: this.bucket }))
          console.log(`✅ MinIO bucket "${this.bucket}" created`)
        } catch (createError) {
          console.error(`❌ Failed to create bucket "${this.bucket}":`, createError)
        }
      } else {
        console.error('❌ Error checking bucket:', error)
      }
    }

    // Set public read policy for the bucket
    await this.setBucketPublicPolicy()
  }

  /**
   * Set bucket policy to allow public read access
   */
  private async setBucketPublicPolicy(): Promise<void> {
    const policy = {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: '*',
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${this.bucket}/*`]
        }
      ]
    }

    try {
      await this.s3Client.send(new PutBucketPolicyCommand({
        Bucket: this.bucket,
        Policy: JSON.stringify(policy)
      }))
      console.log(`✅ MinIO bucket "${this.bucket}" set to public read`)
    } catch (error) {
      console.error(`⚠️ Could not set bucket policy (may already be set):`, error)
    }
  }

  /**
   * Generate presigned URL for direct upload from client
   * @param filename - Name of the file
   * @param contentType - MIME type (image/jpeg, image/png, etc.)
   * @param expiresIn - URL expiration time in seconds (default: 5 minutes)
   * @returns Object with presigned URL and file key
   */
  async generatePresignedUrl(
    filename: string,
    contentType: string,
    expiresIn: number = 300 // 5 minutes
  ): Promise<{ url: string; key: string }> {
    // Generate unique key with timestamp
    const timestamp = Date.now()
    const key = `uploads/${timestamp}-${filename}`

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    })

    try {
      const url = await getSignedUrl(this.s3Client, command, { expiresIn })

      console.log(`✅ Generated presigned URL for ${key}`)

      return {
        url,
        key,
      }
    } catch (error) {
      console.error('❌ Failed to generate presigned URL:', error)
      throw new Error('Failed to generate upload URL')
    }
  }

  /**
   * Get public URL for uploaded file
   * @param key - File key in MinIO
   * @returns Public URL to access the file
   */
  getPublicUrl(key: string): string {
    // Use public URL if configured (for production with nginx proxy)
    const publicUrl = process.env.MINIO_PUBLIC_URL
    if (publicUrl) {
      return `${publicUrl}/${key}`
    }
    // Fallback to direct MinIO URL
    const useSSL = process.env.MINIO_USE_SSL === 'true'
    return `http${useSSL ? 's' : ''}://${this.endpoint}:${this.port}/${this.bucket}/${key}`
  }

  /**
   * Delete file from MinIO
   * @param key - File key to delete
   */
  async deleteFile(key: string): Promise<void> {
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        })
      )

      console.log(`✅ Deleted file ${key}`)
    } catch (error) {
      console.error(`❌ Failed to delete file ${key}:`, error)
      throw new Error('Failed to delete file')
    }
  }

  /**
   * Validate file type
   * @param contentType - MIME type to validate
   * @returns true if valid image type
   */
  isValidImageType(contentType: string): boolean {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    return validTypes.includes(contentType.toLowerCase())
  }

  /**
   * Validate file size
   * @param size - File size in bytes
   * @param maxSize - Maximum allowed size in MB (default: 5MB)
   * @returns true if file size is valid
   */
  isValidFileSize(size: number, maxSize: number = 5): boolean {
    const maxBytes = maxSize * 1024 * 1024 // Convert MB to bytes
    return size <= maxBytes
  }

  /**
   * Upload file directly to MinIO (proxy upload)
   * @param filename - Name of the file
   * @param contentType - MIME type
   * @param data - File data as Buffer
   * @returns Object with file key and public URL
   */
  async uploadFile(
    filename: string,
    contentType: string,
    data: Buffer
  ): Promise<{ key: string; publicUrl: string }> {
    // Generate unique key with timestamp
    const timestamp = Date.now()
    const key = `uploads/${timestamp}-${filename}`

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
      Body: data,
    })

    try {
      await this.s3Client.send(command)
      const publicUrl = this.getPublicUrl(key)

      console.log(`✅ Uploaded file ${key}`)

      return {
        key,
        publicUrl,
      }
    } catch (error) {
      console.error('❌ Failed to upload file:', error)
      throw new Error('Failed to upload file')
    }
  }
}
