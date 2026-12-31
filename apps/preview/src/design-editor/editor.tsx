import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'

import { type AppKit, writeCode } from '@/app-kit/kit-address'
import { KitCommands } from '@/app-kit/kit-commands'
import { KitSection } from '@/app-kit/kit-section'
import { PickedList } from '@/app-kit/picked-list'
import { StartChoices } from '@/app-kit/start-choices'
import { useKitPicks } from '@/app-kit/use-kit-picks'
import kitCopy from '@/copy/app-kit.json'

import { StickyStage, WideBench } from './bench-box'
import { ChoicePanel } from './choice-panel'
import type { DesignSettings } from './settings'
import { Stage, type StageView } from './stage'

interface DesignEditorProps {
  kit: AppKit
  onKitChange: (kit: AppKit) => void
}

const NARROWEST_BENCH = 760
// The panel, the list and a phone beside each other.
const NARROWEST_BENCH_WITH_LIST = 940

// A stage that is always in view, and beside it the things to choose from.
export function DesignEditor({ kit, onKitChange }: DesignEditorProps) {
  const [shownView, setShownView] = useState<StageView>('app')
  const [editorWidth, setEditorWidth] = useState(0)
  const kitPicks = useKitPicks({ kit, onKitChange })

  const { picks } = kit
  const isMeasured = editorWidth > 0
  const isWide = editorWidth >= NARROWEST_BENCH
  const hasListOnStage = editorWidth >= NARROWEST_BENCH_WITH_LIST

  function handleSettingsChange(settings: DesignSettings) {
    onKitChange({ ...kit, settings })
  }

  // What is picked shows on the phone, so the phone comes back.
  function handleToggle(name: string) {
    setShownView('app')
    kitPicks.toggle(name)
  }

  function handleLayout(event: LayoutChangeEvent) {
    setEditorWidth(event.nativeEvent.layout.width)
  }

  const pickedList = (
    <PickedList
      isColorMixLocked={kitPicks.isColorMixLocked}
      lockedNames={kitPicks.lockedNames}
      picks={picks}
      onRemove={kitPicks.toggle}
      onToggleColorMixLock={kitPicks.toggleColorMixLock}
      onToggleLock={kitPicks.toggleLock}
    />
  )

  const stage = (
    <Stage
      isWide={isWide}
      kit={kit}
      phoneStart={kitPicks.phoneStart}
      pickedList={hasListOnStage && pickedList}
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
        <View>
          <StickyStage>{stage}</StickyStage>
          {panel}
        </View>
      )}

      {isMeasured && hasListOnStage == false && (
        <KitSection line={kitCopy.pickedLine} title={kitCopy.pickedTitle}>
          {pickedList}
        </KitSection>
      )}

      <KitSection line={readTakeLine(picks.length)} title={kitCopy.takeTitle}>
        {picks.length > 0 && <KitCommands code={writeCode(kit)} />}
      </KitSection>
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
})
