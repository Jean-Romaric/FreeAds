// app/api/admin/dashboard/route.ts
import { prisma } from '@/app/lib/prisma'
import { getAuthUser, requireAdmin } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const authUser = getAuthUser(request)
    requireAdmin(authUser)

    // Toutes les requêtes de comptage en parallèle pour la performance
    const [
      totalUsers,
      totalAds,
      pendingAds,
      activeAds,
      soldAds,
      totalCategories,
      totalLocations,
      totalConversations,
      totalMessages,
      totalFavorites,
      newUsersThisWeek,
      newAdsThisWeek
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.ad.count({ where: { deletedAt: null } }),
      prisma.ad.count({ where: { deletedAt: null, status: 'en_attente' } }),
      prisma.ad.count({ where: { deletedAt: null, status: 'active' } }),
      prisma.ad.count({ where: { deletedAt: null, status: 'vendue' } }),//crée une route 
      prisma.category.count({ where: { deletedAt: null } }),
      prisma.location.count({ where: { deletedAt: null } }),
      prisma.conversation.count(),//
      prisma.message.count({ where: { deletedAt: null } }),
      prisma.favorite.count({ where: { deletedAt: null } }),
      prisma.user.count({
        where: {
          deletedAt: null,
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      }),
      prisma.ad.count({
        where: {
          deletedAt: null,
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      })
    ])

    // Top 5 catégories les plus utilisées
    const topCategories = await prisma.category.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        _count: { select: { ads: true } }//compter le nombre d'annonce liée acette categorie
      },
      orderBy: { ads: { _count: 'desc' } },//5, 4, 3, 2, 1
      take: 5
    })

    return NextResponse.json({
      users: {
        total: totalUsers,
        newThisWeek: newUsersThisWeek
      },
      ads: {
        total: totalAds,
        pending: pendingAds,
        active: activeAds,
        sold: soldAds,
        newThisWeek: newAdsThisWeek
      },
      categories: { total: totalCategories },
      locations: { total: totalLocations },
      conversations: { total: totalConversations },
      messages: { total: totalMessages },
      favorites: { total: totalFavorites },
      topCategories: topCategories.map(c => ({
        id: c.id,
        name: c.name,
        adsCount: c._count.ads
      }))
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }
    if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
      return NextResponse.json({ error: 'Interdit' }, { status: 403 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}