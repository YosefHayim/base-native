import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { kitRoles } from 'touchmade-command/kit-list'

import { type AppKit, writeCode } from '@/app-kit/kit-address'
import type { KitRole } from '@/app-kit/part-tray'
import kitCopy from '@/copy/app-kit.json'
import copy from '@/copy/design-editor.json'
import { CommandLine } from '@/docs/component-page/command-line'
import { writeInstallCommand } from '@/docs/component-page/install-command'
import { docsColors } from '@/docs/theme/docs-colors'

import { StickyTabs } from './bench-box'
import { LookChoices } from './choices/look-choices'
import { MovementChoices } from './choices/movement-choices'
import { LatePart } from './late-part'
import { lateViews } from './late-views'
import { ResetButton } from './reset-button'
import type { DesignSettings } from './settings'
import { TextTabs } from './text-tabs'

type PanelPart = 'look' | 'movement' | 'components' | 'screens'

interface ChoicePanelProps {
  kit: AppKit
  // The chosen color as it shows on this page, for the pictures.
  paint: string
  // Beside the phone it scrolls by itself. Below it, the page scrolls.
  isBesidePhone: boolean
  onSettingsChange: (settings: DesignSettings) => void
  onToggle: (name: string) => void
}

export function ChoicePanel({
  kit,
  paint,
  isBesidePhone,
  onSettingsChange,
  onToggle,
}: ChoicePanelProps) {
  const styles = useStyles(createStyles)
  const [shownPart, setShownPart] = useState<PanelPart>('look')
  const [shownRole, setShownRole] = useState<KitRole>('number')

  const { settings, picks } = kit

  const choices = (
    <View
      id="design-choices"
      style={[styles.choices, isBesidePhone && styles.choicesInPanel]}
    >
      {/* It only hides, so a color that is half typed is still there. */}
      <View style={shownPart != 'look' && styles.hidden}>
        <LookChoices
          paint={paint}
          settings={settings}
          onSettingsChange={onSettingsChange}
        />
      </View>

      {shownPart == 'movement' && (
        <MovementChoices
          paint={paint}
          settings={settings}
          onSettingsChange={onSettingsChange}
        />
      )}

      {shownPart == 'components' && (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TextTabs
              chosenName={shownRole}
              tabs={roleTabs}
              onChoose={setShownRole}
            />
          </ScrollView>
          <LatePart
            key={shownRole}
            view={lateViews.componentTray}
            viewProps={{ role: shownRole, settings, picks, onToggle }}
          />
        </>
      )}

      {shownPart == 'screens' && (
        <LatePart
          view={lateViews.screenTray}
          viewProps={{ settings, picks, onToggle }}
        />
      )}
    </View>
  )

  const top = (
    <View style={[styles.top, isBesidePhone && styles.topInPanel]}>
      {/* On the narrowest phone the tabs scroll, so Reset stays whole. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsRoom}
      >
        <TextTabs
          chosenName={shownPart}
          tabs={panelParts}
          onChoose={setShownPart}
        />
      </ScrollView>
      <ResetButton settings={settings} onSettingsChange={onSettingsChange} />
    </View>
  )

  return (
    <View
      aria-label={copy.settings}
      role="group"
      style={[styles.panel, isBesidePhone && styles.panelBesidePhone]}
    >
      {isBesidePhone && top}
      {isBesidePhone == false && <StickyTabs>{top}</StickyTabs>}

      {isBesidePhone && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.scroller}
        >
          {choices}
        </ScrollView>
      )}
      {isBesidePhone == false && choices}

      {picks.length > 0 && isBesidePhone && (
        <View style={styles.command}>
          <CommandLine
            command={writeInstallCommand(
              `npx touchmade create my-app --kit ${writeCode(kit)}`,
              'npm',
            )}
          />
        </View>
      )}
    </View>
  )
}

const panelParts: readonly { name: PanelPart; title: string }[] = [
  { name: 'look', title: copy.lookTab },
  { name: 'movement', title: copy.movementTab },
  { name: 'components', title: kitCopy.componentsTitle },
  { name: 'screens', title: kitCopy.screensTitle },
]

const roleTabs = kitRoles.map(function createTab(role) {
  return { name: role, title: kitCopy.roles[role] }
})

const PANEL_SIDE = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    panel: {
      width: '100%',
    },
    panelBesidePhone: {
      width: 380,
      height: '100%',
      overflow: 'hidden',
      borderRadius: 20,
      borderCurve: 'continuous',
      backgroundColor: docsColors.surface,
      boxShadow: `0 0 0 1px ${docsColors.hairline}, ${docsColors.sheetShadow}`,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      paddingVertical: 10,
      backgroundColor: design.background,
    },
    tabsRoom: {
      flexGrow: 0,
      flexShrink: 1,
    },
    hidden: {
      display: 'none',
    },
    topInPanel: {
      paddingStart: 10,
      paddingEnd: 10,
      borderBottomWidth: 1,
      borderBottomColor: docsColors.hairline,
    },
    scroller: {
      flex: 1,
      minHeight: 0,
    },
    choices: {
      gap: 12,
      paddingBottom: 24,
    },
    choicesInPanel: {
      paddingHorizontal: PANEL_SIDE,
      paddingTop: 14,
    },
    command: {
      padding: 10,
      borderTopWidth: 1,
      borderTopColor: docsColors.hairline,
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)
