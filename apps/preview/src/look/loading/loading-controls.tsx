import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'

import { docsColors } from '@/docs/docs-colors'
import { PageThemeToggle } from '@/docs/page-theme-toggle'
import { Segments } from '@/docs/segments'

import { speedSegments } from './loading-ways'
import type { LoadingSpeed } from './slow-pages'

interface LoadingControlsProps {
  speed: LoadingSpeed
  onSpeedChange: (speed: LoadingSpeed) => void
  onAgain: () => void
  onNext: () => void
  children?: ReactNode
}

// Only for choosing between the three. The website never shows these.
export function LoadingControls({
  speed,
  onSpeedChange,
  onAgain,
  onNext,
  children,
}: LoadingControlsProps) {
  return (
    <View style={looks.controls}>
      <Button label="Load again" size="sm" onPress={onAgain} />
      <Button
        label="Next component"
        size="sm"
        variant="outline"
        onPress={onNext}
      />
      <View style={looks.speeds}>
        <Segments
          chosen={speed}
          isRadioGroup={true}
          label="How fast the connection is"
          segments={speedSegments}
          onChoose={onSpeedChange}
        />
      </View>
      {children}
      <PageThemeToggle label="Light or dark" />
    </View>
  )
}

const looks = StyleSheet.create({
  controls: {
    maxWidth: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  speeds: {
    padding: 4,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
})
