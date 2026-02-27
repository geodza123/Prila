import { FastifyReply, FastifyRequest } from 'fastify'
import { commentsService } from '../services/comments.service'

interface PollParams {
    id: string
}

interface CommentParams {
    commentId: string
}

interface CreateCommentBody {
    text: string
}

interface CommentsQuery {
    limit?: string
    offset?: string
}

export class CommentsController {
    async getComments(
        request: FastifyRequest<{ Params: PollParams; Querystring: CommentsQuery }>,
        reply: FastifyReply
    ) {
        try {
            const { id: pollId } = request.params
            const limit = parseInt(request.query.limit || '50')
            const offset = parseInt(request.query.offset || '0')
            const result = await commentsService.getComments(pollId, limit, offset)
            return reply.send(result)
        } catch (error: any) {
            return reply.code(500).send({ error: error.message })
        }
    }

    async createComment(
        request: FastifyRequest<{ Params: PollParams; Body: CreateCommentBody }>,
        reply: FastifyReply
    ) {
        try {
            const userId = (request as any).userId
            const { id: pollId } = request.params
            const { text } = request.body
            const comment = await commentsService.createComment(userId, pollId, text)
            return reply.code(201).send(comment)
        } catch (error: any) {
            if (error.message === 'Poll not found') {
                return reply.code(404).send({ error: error.message })
            }
            return reply.code(400).send({ error: error.message })
        }
    }

    async deleteComment(
        request: FastifyRequest<{ Params: CommentParams }>,
        reply: FastifyReply
    ) {
        try {
            const userId = (request as any).userId
            const { commentId } = request.params
            await commentsService.deleteComment(userId, commentId)
            return reply.send({ success: true })
        } catch (error: any) {
            if (error.message === 'Comment not found') {
                return reply.code(404).send({ error: error.message })
            }
            if (error.message === 'Not authorized to delete this comment') {
                return reply.code(403).send({ error: error.message })
            }
            return reply.code(500).send({ error: error.message })
        }
    }
}
