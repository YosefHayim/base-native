import { useRouter } from 'expo-router'
import { useEffect, useEffectEvent } from 'react'

import { readAskedPage } from '@/docs/window/device-page'

export function generateMetadata() {
  return { robots: { index: false } }
}

// The page that a phone or a tablet on the stage opens first. It goes on to the
// component by itself, which then stands there without the website around it.
export default function OnDeviceRoute() {
  const router = useRouter()

  const goToComponent = useEffectEvent(function goToComponent() {
    const askedPage = readAskedPage()

    if (askedPage != null) {
      router.replace(askedPage)
    }
  })

  useEffect(function goOnOnce() {
    goToComponent()
  }, [])

  return null
}
