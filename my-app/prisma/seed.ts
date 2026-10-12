import bcrypt from 'bcrypt'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../app/generated/prisma/client'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL est requis pour charger les donnees de test.')
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
})

async function findOrCreateCategory(name: string) {
  const existing = await prisma.category.findFirst({
    where: { name, deletedAt: null },
  })
  return existing ?? prisma.category.create({ data: { name } })
}

async function findOrCreateLocation(ville: string) {
  const existing = await prisma.location.findFirst({
    where: { ville, deletedAt: null },
  })
  return existing ?? prisma.location.create({ data: { ville } })
}

async function findOrCreateAd(data: {
  userId: number
  categoryId: number
  locationId: number
  title: string
  price: number
  description: string
  condition: 'nouveau' | 'bon_etat' | 'use'
  status: 'active' | 'vendue' | 'en_attente'
}) {
  const existing = await prisma.ad.findFirst({
    where: { userId: data.userId, title: data.title },
  })

  return existing
    ? prisma.ad.update({ where: { id: existing.id }, data })
    : prisma.ad.create({ data })
}

async function addPhotoIfMissing(adId: number, url: string) {
  const existing = await prisma.photo.findFirst({ where: { adId, url } })
  if (!existing) await prisma.photo.create({ data: { adId, url } })
}

async function addMessageIfMissing(
  conversationId: number,
  senderId: number,
  content: string,
) {
  const existing = await prisma.message.findFirst({
    where: { conversationId, senderId, content },
  })
  if (!existing) {
    await prisma.message.create({
      data: { conversationId, senderId, content },
    })
  }
}

async function main() {
  const password = await bcrypt.hash('FreeAds123!', 10)
  const seller = await prisma.user.upsert({
    where: { email: 'vendeur@freeads.test' },
    update: { name: 'Samira Test', password, role: 'user', deletedAt: null },
    create: {
      name: 'Samira Test',
      email: 'vendeur@freeads.test',
      password,
      phone: '0600000001',
      role: 'user',
    },
  })
  const buyer = await prisma.user.upsert({
    where: { email: 'acheteur@freeads.test' },
    update: { name: 'Karim Test', password, role: 'user', deletedAt: null },
    create: {
      name: 'Karim Test',
      email: 'acheteur@freeads.test',
      password,
      phone: '0600000002',
      role: 'user',
    },
  })
  await prisma.user.upsert({
    where: { email: 'admin@freeads.test' },
    update: { name: 'Admin Test', password, role: 'admin', deletedAt: null },
    create: {
      name: 'Admin Test',
      email: 'admin@freeads.test',
      password,
      role: 'admin',
    },
  })

  const bikes = await findOrCreateCategory('Velos')
  const furniture = await findOrCreateCategory('Meubles')
  const electronics = await findOrCreateCategory('Informatique')
  const paris = await findOrCreateLocation('Paris')
  const lyon = await findOrCreateLocation('Lyon')

  const ads = await Promise.all([
    findOrCreateAd({
      userId: seller.id,
      categoryId: bikes.id,
      locationId: paris.id,
      title: 'Velo de ville en bon etat',
      price: 120,
      description: 'Velo entretenu, pret a rouler. Remise en main propre a Paris.',
      condition: 'bon_etat',
      status: 'active',
    }),
    findOrCreateAd({
      userId: seller.id,
      categoryId: furniture.id,
      locationId: lyon.id,
      title: 'Chaise de bureau ergonomique',
      price: 45,
      description: 'Chaise confortable avec hauteur reglable, quelques marques d usage.',
      condition: 'use',
      status: 'vendue',
    }),
    findOrCreateAd({
      userId: seller.id,
      categoryId: electronics.id,
      locationId: paris.id,
      title: 'Ordinateur portable neuf',
      price: 650,
      description: 'Ordinateur portable neuf, jamais utilise, vendu dans sa boite.',
      condition: 'nouveau',
      status: 'en_attente',
    }),
  ])

  const photoUrls = [
    'https://images.unsplash.com/photo-1485965120184-e220f721d03e',
    'https://images.unsplash.com/photo-1503602642458-232111445657',
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853',
  ]
  for (const [index, ad] of ads.entries()) {
    await addPhotoIfMissing(ad.id, photoUrls[index])
  }

  await prisma.favorite.upsert({
    where: { userId_adId: { userId: buyer.id, adId: ads[0].id } },
    update: { deletedAt: null },
    create: { userId: buyer.id, adId: ads[0].id },
  })

  let conversation = await prisma.conversation.findFirst({
    where: { adId: ads[0].id, user1Id: seller.id, user2Id: buyer.id },
  })
  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { adId: ads[0].id, user1Id: seller.id, user2Id: buyer.id },
    })
  }

  await addMessageIfMissing(
    conversation.id,
    buyer.id,
    'Bonjour, votre velo est-il toujours disponible ?',
  )
  await addMessageIfMissing(
    conversation.id,
    seller.id,
    'Bonjour, oui, il est toujours disponible.',
  )

  console.log('Donnees de test ajoutees ou deja presentes.')
  console.log('Comptes: vendeur@freeads.test, acheteur@freeads.test, admin@freeads.test')
  console.log('Mot de passe commun: FreeAds123!')
  console.log('Modeles remplis: User, Category, Location, Ad, Photo, Favorite, Conversation, Message.')
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
