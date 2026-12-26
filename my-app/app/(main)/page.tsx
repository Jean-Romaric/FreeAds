import { Suspense } from 'react'
import Hero from '@/components/home/Hero'
import HomeContent from '@/components/home/HomeContent'

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={null}>
        <HomeContent />
      </Suspense>
    </>
  )
}