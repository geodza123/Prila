import { prisma } from '../lib/prisma'
import { addXp, deductXp } from '../utils/xp'
import { notificationsService } from './notifications.service'

// Вехи для пуш-уведомлений (автору опроса)
const VOTE_MILESTONES = [5, 10, 25, 50, 100, 250, 500, 1000]

export class VotesService {
  // Vote on a poll
  async vote(userId: string, pollId: string, optionId: string) {
    // Check if poll exists and is active
    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      include: { options: true }
    })

    if (!poll) {
      throw new Error('Poll not found')
    }

    if (poll.status !== 'active') {
      throw new Error('Poll is not active')
    }

    // Check if option belongs to poll
    const option = poll.options.find(opt => opt.id === optionId)
    if (!option) {
      throw new Error('Invalid option for this poll')
    }

    // Check if user already voted
    const existingVote = await prisma.vote.findUnique({
      where: {
        pollId_userId: {
          pollId,
          userId
        }
      }
    })

    if (existingVote) {
      throw new Error('Вы уже голосовали в этом опросе')
    }

    // Бонус XP за правильный ответ в викторине
    const isQuizCorrect = poll.correctOptionId ? optionId === poll.correctOptionId : false
    const voterXpReward = (poll.type === 'quiz' && isQuizCorrect) ? 25 : 10

    // Create vote and update counters in transaction
    const [vote] = await prisma.$transaction([
      // Create vote
      prisma.vote.create({
        data: {
          pollId,
          optionId,
          userId
        }
      }),
      // Increment option votes count
      prisma.pollOption.update({
        where: { id: optionId },
        data: { votesCount: { increment: 1 } }
      }),
    ])

    // XP-логика: в сообществах тратим, вне — зарабатываем
    if (poll.communityId) {
      await deductXp(prisma, userId, voterXpReward)
    } else {
      await addXp(prisma, userId, voterXpReward)
    }
    if (poll.userId !== userId) {
      await addXp(prisma, poll.userId, 5)
    }

    // Push на вехах: 5, 10, 25, 50, 100... голосов (fire-and-forget)
    if (poll.userId !== userId) {
      prisma.vote.count({ where: { pollId } }).then(totalVotes => {
        if (VOTE_MILESTONES.includes(totalVotes)) {
          notificationsService.notifyPollVotes(
            poll.userId,
            poll.title,
            totalVotes,
            pollId
          )
        }
      })
    }

    return {
      ...vote,
      isCorrect: isQuizCorrect,
      correctOptionId: poll.correctOptionId || null,
      xpEarned: voterXpReward
    }
  }

  // Время (мс) в течение которого можно изменить голос
  static readonly VOTE_CHANGE_WINDOW_MS = 5 * 60 * 1000

  // Change vote within 5-minute window
  async changeVote(userId: string, pollId: string, newOptionId: string) {
    const existingVote = await prisma.vote.findUnique({
      where: {
        pollId_userId: { pollId, userId }
      },
      include: {
        poll: { include: { options: true } }
      }
    })

    if (!existingVote) {
      throw new Error('You have not voted on this poll')
    }

    // Проверка 5-минутного окна
    const elapsed = Date.now() - existingVote.createdAt.getTime()
    if (elapsed > VotesService.VOTE_CHANGE_WINDOW_MS) {
      throw new Error('Vote change time expired')
    }

    if (existingVote.optionId === newOptionId) {
      throw new Error('You already voted for this option')
    }

    // Проверка, что новая опция принадлежит этому опросу
    const newOption = existingVote.poll.options.find(opt => opt.id === newOptionId)
    if (!newOption) {
      throw new Error('Invalid option for this poll')
    }

    // Атомарная смена голоса: декремент старой опции, инкремент новой, обновление vote
    const [updatedVote] = await prisma.$transaction([
      prisma.vote.update({
        where: { id: existingVote.id },
        data: { optionId: newOptionId }
      }),
      prisma.pollOption.update({
        where: { id: existingVote.optionId },
        data: { votesCount: { decrement: 1 } }
      }),
      prisma.pollOption.update({
        where: { id: newOptionId },
        data: { votesCount: { increment: 1 } }
      })
    ])

    return updatedVote
  }

  // Get user's voting history
  async getVotingHistory(userId: string) {
    const votes = await prisma.vote.findMany({
      where: { userId },
      include: {
        poll: {
          include: {
            options: true,
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            },
            _count: {
              select: { votes: true }
            }
          }
        },
        option: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Transform the data to match frontend expectations
    return votes.map(vote => ({
      id: vote.id,
      userId: vote.userId,
      pollId: vote.pollId,
      optionId: vote.optionId,
      createdAt: vote.createdAt.toISOString(),
      option: {
        id: vote.option.id,
        pollId: vote.option.pollId,
        text: vote.option.text,
        imageUrl: vote.option.imageUrl,
        order: vote.option.order,
        voteCount: vote.option.votesCount // Map votesCount to voteCount
      },
      poll: {
        id: vote.poll.id,
        title: vote.poll.title,
        category: vote.poll.category,
        imageUrl: vote.poll.imageUrl,
        creatorId: vote.poll.userId,
        isOfficial: vote.poll.isOfficial,
        status: vote.poll.status as 'active' | 'ended',
        endsAt: vote.poll.endsAt?.toISOString() || null,
        createdAt: vote.poll.createdAt.toISOString(),
        totalVotes: vote.poll._count.votes,
        favoritesCount: 0,
        creator: {
          id: vote.poll.user.id,
          username: vote.poll.user.username,
          avatar: vote.poll.user.avatar
        },
        options: vote.poll.options.map(opt => ({
          id: opt.id,
          pollId: opt.pollId,
          text: opt.text,
          imageUrl: opt.imageUrl,
          order: opt.order,
          voteCount: opt.votesCount // Map votesCount to voteCount
        }))
      }
    }))
  }
}
