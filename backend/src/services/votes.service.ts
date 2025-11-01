import { prisma } from '../lib/prisma'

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
      throw new Error('You have already voted on this poll')
    }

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
      // Award XP to voter
      prisma.user.update({
        where: { id: userId },
        data: { xp: { increment: 10 } }
      }),
      // Award XP to poll creator
      prisma.user.update({
        where: { id: poll.userId },
        data: { xp: { increment: 5 } }
      })
    ])

    return vote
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

    return votes
  }
}
