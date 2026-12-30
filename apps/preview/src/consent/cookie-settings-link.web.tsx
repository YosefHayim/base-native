import { useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { Icon } from 'touchmade/icon'

import { useIsStatisticsOn } from '@/statistics/project-key'

import type { CookieSettingsLinkProps } from './cookie-settings-link'
import { settingsDoor } from './settings-door'
import { words } from './words'

// Looks like the links beside it. Without statistics there is nothing to set.
export function CookieSettingsLink({
  style,
  hoveredStyle,
  labelStyle,
}: CookieSettingsLinkProps) {
  const isStatisticsOn = useIsStatisticsOn()
  const [isHovered, setIsHovered] = useState(false)

  if (isStatisticsOn == false) {
    return null
  }

  return (
    <Pressable
      role="button"
      style={StyleSheet.flatten([
        style,
        styles.signAndLabel,
        isHovered && hoveredStyle,
      ])}
      onHoverIn={function startHover() {
        setIsHovered(true)
      }}
      onHoverOut={function endHover() {
        setIsHovered(false)
      }}
      onPress={settingsDoor.knock}
    >
      <Icon color="mutedForeground" height={16} name="cookie" width={16} />
      <Text style={labelStyle}>{words.settings}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  signAndLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
})
