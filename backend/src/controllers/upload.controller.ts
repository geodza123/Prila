import { FastifyRequest, FastifyReply } from 'fastify'
import { MultipartFile } from '@fastify/multipart'
import { UploadService } from '../services/upload.service'

const uploadService = new UploadService()
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export class UploadController {
  /**
   * Generate presigned URL for image upload
   * POST /api/upload/presigned-url
   */
  async getPresignedUrl(
    request: FastifyRequest<{
      Body: {
        filename: string
        contentType: string
      }
    }>,
    reply: FastifyReply
  ) {
    try {
      const { filename, contentType } = request.body

      // Validate input
      if (!filename || !contentType) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'filename and contentType are required',
        })
      }

      // Validate content type
      if (!uploadService.isValidImageType(contentType)) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'Invalid image type. Allowed: JPEG, PNG, WebP',
        })
      }

      // Generate presigned URL
      const result = await uploadService.generatePresignedUrl(filename, contentType)

      // Get public URL for the file
      const publicUrl = uploadService.getPublicUrl(result.key)

      return reply.send({
        uploadUrl: result.url,
        key: result.key,
        publicUrl,
        expiresIn: 300, // 5 minutes
      })
    } catch (error: any) {
      request.log.error('Get presigned URL error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: error.message || 'Failed to generate upload URL',
      })
    }
  }

  /**
   * Delete uploaded file
   * DELETE /api/upload/:key
   */
  async deleteFile(
    request: FastifyRequest<{ Params: { key: string } }>,
    reply: FastifyReply
  ) {
    try {
      const { key } = request.params

      if (!key) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'key is required',
        })
      }

      // Decode key (it might be URL encoded)
      const decodedKey = decodeURIComponent(key)

      await uploadService.deleteFile(decodedKey)

      return reply.send({
        success: true,
        message: 'File deleted successfully',
      })
    } catch (error: any) {
      request.log.error('Delete file error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: error.message || 'Failed to delete file',
      })
    }
  }

  /**
   * Upload file via multipart form data (proxy upload)
   * POST /api/upload
   */
  async uploadFile(
    request: FastifyRequest,
    reply: FastifyReply
  ) {
    try {
      const data = await request.file()

      if (!data) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'No file uploaded',
        })
      }

      const { filename, mimetype } = data

      // Validate content type
      if (!uploadService.isValidImageType(mimetype)) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'Invalid image type. Allowed: JPEG, PNG, WebP',
        })
      }

      // Read file buffer
      const chunks: Buffer[] = []
      for await (const chunk of data.file) {
        chunks.push(chunk)
      }
      const buffer = Buffer.concat(chunks)

      // Validate file size
      if (!uploadService.isValidFileSize(buffer.length, 10)) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'File too large. Maximum size: 10MB',
        })
      }

      // Upload to MinIO
      const result = await uploadService.uploadFile(filename, mimetype, buffer)

      return reply.send({
        success: true,
        key: result.key,
        publicUrl: result.publicUrl,
      })
    } catch (error: any) {
      request.log.error('Upload file error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: error.message || 'Failed to upload file',
      })
    }
  }
}
