import { CopyButton } from 'base-native/copy-button'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/copy-button.json'
import { copyOnDevice } from '@/docs/copy-on-device'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function CopyButtonShowcase() {
  const [hasFailed, setHasFailed] = useState(false)

  function handleCopyFailed() {
    setHasFailed(true)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={looks.invitation}>
        <Text style={looks.label}>{copy.linkLabel}</Text>

        <View style={looks.linkPlate}>
          <Text numberOfLines={1} selectable={true} style={looks.link}>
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

      <View style={looks.wifi}>
        <View style={looks.wifiWords}>
          <Text style={looks.label}>{copy.wifiLabel}</Text>
          <Text selectable={true} style={looks.password}>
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

      {hasFailed && <Text style={looks.line}>{copy.failed}</Text>}
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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
