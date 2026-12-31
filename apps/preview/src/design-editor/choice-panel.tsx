import { lazy, Suspense, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useDesign, useStyles } from 'touchmade/design-provider'
import { Spinner } from 'touchmade/spinner'
import { kitRoles } from 'touchmade-command/kit-list'

import { type AppKit, writeCode } from '@/app-kit/kit-address'
import type { KitRole } from '@/app-kit/part-tray'
import kitCopy from '@/copy/app-kit.json'
import copy from '@/copy/design-editor.json'
import { CommandLine } from '@/docs/component-page/command-line'
import { writeInstallCommand } from '@/docs/component-page/install-command'
import { docsColors } from '@/docs/theme/docs-colors'
import { usePageTheme } from '@/docs/theme/use-page-theme'

import { StickyTabs } from './bench-box'
import { LookChoices } from './choices/look-choices'
import { MovementChoices } from './choices/movement-choices'
import { ResetButton } from './reset-button'
import { createDesignFromSettings, type DesignSettings } from './settings'
import { TextTabs } from './text-tabs'

// They show the real components, whose script is large and comes with the phone.
const ComponentTray = lazy(async function loadComponents() {
  const { ComponentTray: LoadedTray } = await import('@/app-kit/part-tray')

  return { default: LoadedTray }
})
const ScreenTray = lazy(async function loadScreens() {
  const { ScreenTray: LoadedTray } = await import('@/app-kit/part-tray')

  return { default: LoadedTray }
})

type PanelPart = 'look' | 'movement' | 'components' | 'screens'

interface ChoicePanelProps {
  kit: AppKit
  // Beside the phone it scrolls by itself. Below it, the page scrolls.
  isBesidePhone: boolean
  onSettingsChange: (settings: DesignSettings) => void
  onToggle: (name: string) => void
}

export function ChoicePanel({
  kit,
  isBesidePhone,
  onSettingsChange,
  onToggle,
}: ChoicePanelProps) {
  const styles = useStyles(createStyles)
  const [shownPart, setShownPart] = useState<PanelPart>('look')
  const [shownRole, setShownRole] = useState<KitRole>('number')
  const paint = usePaint(kit.settings)

  const { settings, picks } = kit

  const choices = (
    <View style={[styles.choices, isBesidePhone && styles.choicesInPanel]}>
      {shownPart == 'look' && (
        <LookChoices
          paint={paint}
          settings={settings}
          onSettingsChange={onSettingsChange}
        />
      )}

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
          <Suspense fallback={<WaitingTray />}>
            <ComponentTray
              key={shownRole}
              picks={picks}
              role={shownRole}
              settings={settings}
              onToggle={onToggle}
            />
          </Suspense>
        </>
      )}

      {shownPart == 'screens' && (
        <Suspense fallback={<WaitingTray />}>
          <ScreenTray picks={picks} settings={settings} onToggle={onToggle} />
        </Suspense>
      )}
    </View>
  )

  const top = (
    <View style={[styles.top, isBesidePhone && styles.topInPanel]}>
      <TextTabs
        chosenName={shownPart}
        tabs={panelParts}
        onChoose={setShownPart}
      />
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

function WaitingTray() {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.waiting}>
      <Spinner />
    </View>
  )
}

// The pictures lie on this page and not on the phone, so they take the color
// that can be seen here.
function usePaint(settings: DesignSettings) {
  const pageTheme = usePageTheme()
  const { foreground } = useDesign()

  if (settings.brand == null) {
    return foreground
  }

  return createDesignFromSettings(settings)[pageTheme].primary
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
    waiting: {
      height: 200,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
