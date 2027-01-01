import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CopyButton } from 'touchmade/copy-button'
import { design } from 'touchmade/design'

import copy from '@/copy/copy-button.json'
import { copyOnDevice } from '@/docs/component-page/copy-on-device'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function CopyButtonShowcase() {
  const [hasFailed, setHasFailed] = useState(false)

  function handleCopyFailed() {
    setHasFailed(true)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={styles.invitation}>
        <Text style={styles.label}>{copy.linkLabel}</Text>

        <View style={styles.linkPlate}>
          <Text numberOfLines={1} selectable={true} style={styles.link}>
            {copy.link}
          </Text>
          <CopyButton
            entrance="none"
            label={copy.linkCopy}
            size="sm"
            text={copy.link}
            variant="icon"
            onCopy={copyOnDevice}
            onCopyFailed={handleCopyFailed}
          />
        </View>
      </View>

      <View style={styles.wifi}>
        <View style={styles.wifiWords}>
          <Text style={styles.label}>{copy.wifiLabel}</Text>
          <Text selectable={true} style={styles.password}>
            {copy.wifiPassword}
          </Text>
        </View>
        <CopyButton
          entrance="none"
          label={copy.wifiCopy}
          text={copy.wifiPassword}
          onCopy={copyOnDevice}
          onCopyFailed={handleCopyFailed}
        />
      </View>

      {hasFailed && <Text style={styles.line}>{copy.failed}</Text>}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  invitation: {
    gap: 8,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  linkPlate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingStart: 12,
    paddingEnd: 4,
    paddingVertical: 4,
    borderRadius: design.radiusLarge,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  link: {
    flex: 1,
    color: design.foreground,
    fontSize: 14,
  },
  wifi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  wifiWords: {
    flex: 1,
    gap: 3,
  },
  password: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '500',
  },
})
