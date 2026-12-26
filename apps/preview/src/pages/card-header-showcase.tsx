import { CardHeader } from 'base-native/card-header'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/card-header.json'

export function CardHeaderShowcase() {
  const [isPublished, setIsPublished] = useState(false)
  const [note, setNote] = useState(copy.showcaseNote)

  const badgeLabel = pickBadge(isPublished)
  const primaryLabel = pickPrimaryLabel(isPublished)

  function togglePublished() {
    setIsPublished(isPublished == false)
    setNote(copy.showcaseNote)
  }

  function showPreview() {
    setNote(copy.showcasePreviewNote)
  }

  function runMenuAction(actionId: string) {
    if (actionId == 'duplicate') {
      setNote(copy.showcaseDuplicateNote)
      return
    }

    setNote(copy.showcaseLinkNote)
  }

  return (
    <View style={looks.column}>
      <CardHeader
        badgeLabel={badgeLabel}
        entrance="none"
        menuActions={[
          { id: 'share', label: copy.share },
          { id: 'duplicate', label: copy.duplicate },
        ]}
        onPressPrimary={togglePublished}
        onPressSecondary={showPreview}
        onSelectMenuAction={runMenuAction}
        overflowLabel={copy.overflow}
        picture={null}
        primaryLabel={primaryLabel}
        secondaryLabel={copy.secondary}
        supporting={copy.showcaseSupporting}
        title={copy.showcaseTitle}
      />

      <Text accessibilityLiveRegion="polite" style={looks.note}>
        {note}
      </Text>
    </View>
  )
}

function pickBadge(isPublished: boolean) {
  if (isPublished) {
    return copy.showcaseLive
  }

  return copy.showcaseDraft
}

function pickPrimaryLabel(isPublished: boolean) {
  if (isPublished) {
    return copy.showcaseUnpublish
  }

  return copy.primary
}

const looks = StyleSheet.create({
  column: {
    width: '100%',
    gap: 12,
  },
  note: {
    color: theme.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
  },
})
