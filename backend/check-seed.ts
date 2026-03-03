import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const users = await prisma.user.count()
  const polls = await prisma.poll.count()
  const comms = await prisma.community.count()
  const predictions = await prisma.prediction.count()

  console.log(`Users: ${users}`)
  console.log(`Polls: ${polls}`)
  console.log(`Communities: ${comms}`)
  console.log(`Predictions: ${predictions}`)
}

main().finally(() => prisma.$disconnect())
