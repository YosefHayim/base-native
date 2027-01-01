import { type ReactNode, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import {
  PhoneSign,
  RightToLeftSign,
  TabletSign,
  WebSign,
} from '@/docs/shell/website-signs'

import { docsColors, readStageColor } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestWindowWithRow } from '@/docs/window/window-widths'
import en from '@/en.json'
import { type Segment, Segments } from '../segments'
import type { StageDevice } from './stage-state'

export type StageView = 'preview' | 'code'

const viewSegments: Segment<StageView>[] = [
  { name: 'preview', label: en.sectionPreview },
  { name: 'code', label: en.stageCode },
]

const deviceSegments: Segment<StageDevice>[] = [
  { name: 'phone', label: en.stagePhone, sign: <PhoneSign /> },
  { name: 'tablet', label: en.stageTablet, sign: <TabletSign /> },
  { name: 'web', label: en.stageWeb, sign: <WebSign /> },
]

interface StageDockProps {
  view: StageView
  device: StageDevice
  isDark: boolean
  isRightToLeft: boolean
  isSettingsOpen: boolean
  hasSettings: boolean
  onViewChange: (view: StageView) => void
  onDeviceChange: (device: StageDevice) => void
  onDarkToggle: () => void
  onDirectionToggle: () => void
  onPlayAgain: () => void
  onSettingsToggle: () => void
}

// The bar at the front of the stage.
export function StageDock({
  view,
  device,
  isDark,
  isRightToLeft,
  isSettingsOpen,
  hasSettings,
  onViewChange,
  onDeviceChange,
  onDarkToggle,
  onDirectionToggle,
  onPlayAgain,
  onSettingsToggle,
}: StageDockProps) {
  return (
    <WindowBox id="stage-dock" style={styles.dock} windowLooks={dockLooks}>
      <Segments
        chosen={view}
        label={en.stageView}
        segments={viewSegments}
        onChoose={onViewChange}
      />

      {/* The app on a phone is a device already. */}
      {Platform.OS == 'web' && (
        <Segments
          chosen={device}
          label={en.stageDevice}
          segments={deviceSegments}
          onChoose={onDeviceChange}
        />
      )}

      <View style={styles.buttons}>
        {Platform.OS == 'web' && (
          <DockButton isOn={isDark} label={en.stageDark} onPress={onDarkToggle}>
            <Icon
              color={pickSignColor(isDark)}
              height={18}
              name="moon"
              width={18}
            />
          </DockButton>
        )}
        <DockButton
          isOn={isRightToLeft}
          label={en.stageRightToLeft}
          onPress={onDirectionToggle}
        >
          <RightToLeftSign color={pickSignColor(isRightToLeft)} />
        </DockButton>
        <DockButton label={en.stagePlayAgain} onPress={onPlayAgain}>
          <Icon height={18} name="refresh" width={18} />
        </DockButton>
      </View>

      {hasSettings && (
        <Pressable
          aria-expanded={isSettingsOpen}
          id="stage-settings-button"
          role="button"
          style={[
            styles.button,
            styles.settings,
            isSettingsOpen && styles.pressed,
          ]}
          onPress={onSettingsToggle}
        >
          <Icon
            color={pickSignColor(isSettingsOpen)}
            height={18}
            name="settings"
            width={18}
          />
          <Text
            style={[styles.label, { color: pickSignColor(isSettingsOpen) }]}
          >
            {en.playgroundSettings}
          </Text>
        </Pressable>
      )}
    </WindowBox>
  )
}

function pickSignColor(isOn: boolean) {
  if (isOn) {
    return design.background
  }

  return design.foreground
}

interface DockButtonProps {
  label: string
  isOn?: boolean
  children: ReactNode
  onPress: () => void
}

function DockButton({ label, isOn, children, onPress }: DockButtonProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <Pressable
      accessibilityLabel={label}
      role="button"
      style={[
        styles.button,
        isHovered && styles.hovered,
        isOn == true && styles.pressed,
      ]}
      onHoverIn={function showHover() {
        setIsHovered(true)
      }}
      onHoverOut={function hideHover() {
        setIsHovered(false)
      }}
      onPress={onPress}
      {...(isOn != null && { 'aria-pressed': isOn })}
    >
      {children}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  dock: {
    zIndex: 2,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 6,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: readStageColor('seeThroughSurface'),
    boxShadow: `0px 20px 40px -24px ${readStageColor('stageShade')}`,
  },
  buttons: {
    flexDirection: 'row',
    gap: 2,
  },
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    borderCurve: 'continuous',
  },
  hovered: {
    backgroundColor: docsColors.fill,
  },
  pressed: {
    backgroundColor: design.foreground,
  },
  settings: {
    width: 'auto',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
})

const dockLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: {
      alignSelf: 'stretch',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 6,
    },
  },
]
