import { type ReactNode, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import { kitComponents, kitScreens } from 'touchmade-command/kit-list'

import { docsColors } from '@/docs/theme/docs-colors'

interface PartCardProps {
  name: string
  isPicked: boolean
  onToggle: (name: string) => void
  // The component or screen itself, small.
  children: ReactNode
}

export function PartCard({
  name,
  isPicked,
  onToggle,
  children,
}: PartCardProps) {
  const styles = useStyles(createStyles)
  const [isPointedAt, setIsPointedAt] = useState(false)
  const title = findTitle(name)

  function handlePress() {
    onToggle(name)
  }

  function handleHoverIn() {
    setIsPointedAt(true)
  }

  function handleHoverOut() {
    setIsPointedAt(false)
  }

  return (
    <View style={styles.card}>
      <View style={styles.glass}>
        {children}

        {/* A line of its own, because the picture covers the one of the card. */}
        <View
          style={[
            styles.edge,
            isPointedAt && styles.pointedEdge,
            isPicked && styles.pickedEdge,
          ]}
        />

        {isPicked && (
          <View style={styles.sign}>
            <Icon color={docsColors.surface} name="check" width={12} />
          </View>
        )}

        {isPicked == false && isPointedAt && (
          <View style={styles.sign}>
            <Icon color={docsColors.surface} name="plus" width={12} />
          </View>
        )}
      </View>
      <Text numberOfLines={1} style={styles.name}>
        {title}
      </Text>

      {/* Over the picture, so nothing in it can be pressed or reached. */}
      <Pressable
        accessibilityLabel={title}
        accessibilityRole="button"
        aria-pressed={isPicked}
        style={styles.cover}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPress={handlePress}
      />
    </View>
  )
}

function findTitle(name: string) {
  const choice = [...kitComponents, ...kitScreens].find(
    function hasName(kitChoice) {
      return kitChoice.name == name
    },
  )

  return choice?.title ?? name
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      gap: 6,
    },
    glass: {
      overflow: 'hidden',
      alignItems: 'center',
      borderRadius: 12,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: 12,
      borderCurve: 'continuous',
    },
    pointedEdge: {
      borderColor: docsColors.faint,
    },
    pickedEdge: {
      borderWidth: 2,
      borderColor: docsColors.accent,
    },
    sign: {
      position: 'absolute',
      top: 6,
      end: 6,
      width: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      backgroundColor: docsColors.accent,
    },
    name: {
      color: docsColors.reading,
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '500',
      textAlign: 'center',
    },
    cover: {
      ...StyleSheet.absoluteFill,
      borderRadius: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
