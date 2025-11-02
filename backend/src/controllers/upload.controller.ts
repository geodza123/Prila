import { FastifyRequest, FastifyReply } from 'fastify'
import { UploadService } from '../services/upload.service'

const uploadService = new UploadService()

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
}
