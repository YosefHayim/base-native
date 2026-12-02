import { useEffect, useState } from 'react'
import { Linking, Text } from 'react-native'

import {
  type SampleKind,
  readSampleKindFromUrl,
} from '@/benchmark/sample-kind'
import { BenchmarkScreen } from '@/pages/benchmark-screen'

export default function BenchmarkRoute() {
  const [profileKind, setProfileKind] = useState<SampleKind | null>(null)
  const [debugUrl, setDebugUrl] = useState('pending')

  useEffect(
    function readProfileUrl() {
      let isActive = true

      function updateProfileKind(url: string | null) {
        if (isActive) {
          setDebugUrl(url ?? 'null')
          setProfileKind(readSampleKindFromUrl(url ?? ''))
        }
      }

      void Linking.getInitialURL().then(updateProfileKind, function ignore() {})
      const subscription = Linking.addEventListener('url', function onUrl(event) {
        updateProfileKind(event.url)
      })

      return function stopReadingProfileUrl() {
        isActive = false
        subscription.remove()
      }
    },
    [],
  )

  return (
    <>
      <Text>{`URL_DEBUG_${debugUrl}_KIND_${String(profileKind)}`}</Text>
      <BenchmarkScreen profileKind={profileKind} />
    </>
  )
}
