import { FastifyInstance } from 'fastify'
import { CommentsController } from '../controllers/comments.controller'
import { authMiddleware } from '../middleware/auth'

const commentsController = new CommentsController()

interface PollParams {
    id: string
}

interface CommentParams {
    commentId: string
}

interface CommentsQuery {
    limit?: string
    offset?: string
}

interface CreateCommentBody {
    text: string
}

export default async function commentsRoutes(app: FastifyInstance) {
    // GET /comments/poll/:id — получить комментарии к опросу
    app.get<{ Params: PollParams; Querystring: CommentsQuery }>('/poll/:id', (request, reply) =>
        commentsController.getComments(request, reply)
    )

    // POST /comments/poll/:id — создать комментарий (требует авторизации)
    app.post<{ Params: PollParams; Body: CreateCommentBody }>('/poll/:id', {
        preHandler: authMiddleware
    }, (request, reply) => commentsController.createComment(request, reply))

    // DELETE /comments/:commentId — удалить комментарий (требует авторизации)
    app.delete<{ Params: CommentParams }>('/:commentId', {
        preHandler: authMiddleware
    }, (request, reply) => commentsController.deleteComment(request, reply))
}
