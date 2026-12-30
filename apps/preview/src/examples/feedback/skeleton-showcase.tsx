import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Skeleton } from 'touchmade/skeleton'

import copy from '@/copy/skeleton.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const LOADING_MILLISECONDS = 2500

export function SkeletonShowcase() {
  const [isLoading, setIsLoading] = useState(true)

  function loadAgain() {
    setIsLoading(true)
  }

  useEffect(
    function finishLoadingLater() {
      if (isLoading == false) {
        return
      }

      const loadingTimer = setTimeout(function finishLoading() {
        setIsLoading(false)
      }, LOADING_MILLISECONDS)

      return function cancelLoading() {
        clearTimeout(loadingTimer)
      }
    },
    [isLoading],
  )

  return (
    <ShowcaseSheet>
      <DoctorCard isLoading={isLoading} />

      <Button
        entrance="none"
        disabled={isLoading}
        label={copy.showcaseReload}
        onPress={loadAgain}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

interface DoctorCardProps {
  isLoading: boolean
}

function DoctorCard({ isLoading }: DoctorCardProps) {
  if (isLoading) {
    return (
      <View style={styles.doctor}>
        <Skeleton entrance="none" style={styles.faceShape} />

        <View style={styles.words}>
          <View style={styles.textRow}>
            <Skeleton entrance="none" style={styles.nameShape} />
          </View>

          <View style={styles.textRow}>
            <Skeleton entrance="none" style={styles.lineShape} />
          </View>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.doctor}>
      <View style={styles.face}>
        <Text style={styles.initials}>{copy.showcaseInitials}</Text>
      </View>

      <View style={styles.words}>
        <Text style={styles.name}>{copy.showcaseName}</Text>
        <Text style={styles.line}>{copy.showcaseVisit}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  doctor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  faceShape: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  face: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: design.secondary,
  },
  initials: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  textRow: {
    height: 20,
    justifyContent: 'center',
  },
  nameShape: {
    width: 140,
    height: 12,
  },
  lineShape: {
    width: 200,
    maxWidth: '100%',
    height: 12,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
})
