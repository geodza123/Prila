import { FastifyInstance } from 'fastify'
import { UploadController } from '../controllers/upload.controller'
import { authMiddleware } from '../middleware/auth'

const uploadController = new UploadController()

export default async function uploadRoutes(app: FastifyInstance) {
  // All routes require authentication
  app.addHook('preHandler', authMiddleware)

  // POST /upload/presigned-url - Get presigned URL for upload
  app.post('/presigned-url', uploadController.getPresignedUrl.bind(uploadController))

  // POST /upload - Upload file via multipart (proxy upload)
  app.post('/', uploadController.uploadFile.bind(uploadController))

  // DELETE /upload/:key - Delete uploaded file
  app.delete('/:key', uploadController.deleteFile.bind(uploadController))
}
