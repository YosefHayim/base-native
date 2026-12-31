import { useEffect, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'

import { type AppKit, writeCode } from '@/app-kit/kit-address'
import { KitCommands } from '@/app-kit/kit-commands'
import { KitSection } from '@/app-kit/kit-section'
import { StartChoices } from '@/app-kit/start-choices'
import { useKitPicks } from '@/app-kit/use-kit-picks'
import kitCopy from '@/copy/app-kit.json'
import { waitUntilIdle } from '@/docs/window/wait-until-idle'

import { StickyStage, WideBench } from './bench-box'
import { ChoicePanel } from './choice-panel'
import { LatePart } from './late-part'
import { lateViews, loadOtherTabs } from './late-views'
import type { DesignSettings } from './settings'
import { Stage, type StageView } from './stage'
import { usePaint } from './use-paint'

interface DesignEditorProps {
  kit: AppKit
  onKitChange: (kit: AppKit) => void
}

// The panel, the shelf and a phone beside each other.
const NARROWEST_BENCH = 900

// A stage that is always in view, and beside it the things to choose from.
export function DesignEditor({ kit, onKitChange }: DesignEditorProps) {
  const [shownView, setShownView] = useState<StageView>('app')
  const [editorWidth, setEditorWidth] = useState(0)
  const kitPicks = useKitPicks({ kit, onKitChange })
  const paint = usePaint(kit.settings)

  useEffect(function loadOtherTabsLater() {
    return waitUntilIdle(loadOtherTabs)
  }, [])

  const { picks } = kit
  const isMeasured = editorWidth > 0
  const isWide = editorWidth >= NARROWEST_BENCH

  function handleSettingsChange(settings: DesignSettings) {
    onKitChange({ ...kit, settings })
  }

  // What is picked shows on the phone, so the phone comes back.
  function handleToggle(name: string) {
    setShownView('app')
    kitPicks.toggle(name)
  }

  function handleShow(name: string) {
    setShownView('app')
    kitPicks.showOnPhone(name)
  }

  function handleLayout(event: LayoutChangeEvent) {
    setEditorWidth(event.nativeEvent.layout.width)
  }

  const pickedShelf = (
    <LatePart
      view={lateViews.pickedShelf}
      viewProps={{
        isColorMixLocked: kitPicks.isColorMixLocked,
        lockedNames: kitPicks.lockedNames,
        paint,
        picks,
        settings: kit.settings,
        onRemove: kitPicks.toggle,
        onShow: handleShow,
        onToggleColorMixLock: kitPicks.toggleColorMixLock,
        onToggleLock: kitPicks.toggleLock,
      }}
    />
  )

  const stage = (
    <Stage
      isWide={isWide}
      kit={kit}
      phoneStart={kitPicks.phoneStart}
      pickedShelf={pickedShelf}
      shownView={shownView}
      start={
        <StartChoices
          canUndo={kitPicks.canUndo}
          isNarrow={isWide == false}
          picks={picks}
          onChooseSet={kitPicks.chooseSet}
          onRandom={kitPicks.rollRandom}
          onUndo={kitPicks.undo}
        />
      }
      onChooseView={setShownView}
    />
  )

  const panel = (
    <ChoicePanel
      isBesidePhone={isWide}
      kit={kit}
      paint={paint}
      onSettingsChange={handleSettingsChange}
      onToggle={handleToggle}
    />
  )

  return (
    <View style={styles.editor} onLayout={handleLayout}>
      {isWide && (
        <WideBench>
          {stage}
          {panel}
        </WideBench>
      )}

      {isMeasured && isWide == false && (
        <View id="narrow-bench">
          <StickyStage>{stage}</StickyStage>
          {panel}
          {/* The phone is still in view here, and shows what is pressed. */}
          <View id="design-shelf" style={styles.shelfBelow}>
            <KitSection line={kitCopy.pickedLine} title={kitCopy.pickedTitle}>
              {pickedShelf}
            </KitSection>
          </View>
        </View>
      )}

      {/* It comes together with the stage, so the stage never pushes it down. */}
      {isMeasured && (
        <KitSection line={readTakeLine(picks.length)} title={kitCopy.takeTitle}>
          {picks.length > 0 && <KitCommands code={writeCode(kit)} />}
        </KitSection>
      )}
    </View>
  )
}

function readTakeLine(pickCount: number) {
  if (pickCount > 0) {
    return kitCopy.takeLine
  }

  return kitCopy.takeEmpty
}

const styles = StyleSheet.create({
  editor: {
    width: '100%',
    gap: 40,
  },
  shelfBelow: {
    paddingTop: 40,
  },
})
