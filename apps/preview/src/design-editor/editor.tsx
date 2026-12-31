import { useEffect, useState } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import type { AppKit } from '@/app-kit/kit-address'
import { KitView } from '@/app-kit/kit-view'
import kitCopy from '@/copy/app-kit.json'
import copy from '@/copy/design-editor.json'
import { CodeBox } from '@/docs/component-page/code-box'
import { waitUntilIdle } from '@/docs/window/wait-until-idle'
import { WakingPart } from '@/docs/window/waking-part'

import { writeDesignCode } from './code'
import { EveryWord } from './every-word'
import { lateViews } from './late-views'
import { type DesignSettings, findAdjustedBrand } from './settings'
import { SettingsDock } from './settings-dock'
import { SettingsPanel } from './settings-panel'
import { StickyBox } from './sticky-box'
import { TextTabs } from './text-tabs'

type EditorView = 'app' | 'controls' | 'wall' | 'code'

interface DesignEditorProps {
  kit: AppKit
  onKitChange: (kit: AppKit) => void
}

const narrowestWindowWithSidePanel = 1180

export function DesignEditor({ kit, onKitChange }: DesignEditorProps) {
  const styles = useStyles(createStyles)
  const [shownView, setShownView] = useState<EditorView>('app')
  const [wasBoardOpened, setBoardOpened] = useState(false)

  const { settings } = kit

  function handleSettingsChange(nextSettings: DesignSettings) {
    onKitChange({ ...kit, settings: nextSettings })
  }

  function handleChooseView(view: EditorView) {
    setShownView(view)

    if (view == 'controls') {
      setBoardOpened(true)
    }
  }

  // Once the page rests, so that a tab usually opens at once.
  useEffect(function loadOtherViews() {
    return waitUntilIdle(function loadBoth() {
      lateViews.loadAhead('board')
      lateViews.loadAhead('wall')
    })
  }, [])

  const viewport = useWindowDimensions()
  const hasSidePanel = viewport.width >= narrowestWindowWithSidePanel

  return (
    <View style={[styles.editor, hasSidePanel && styles.editorWithSidePanel]}>
      {hasSidePanel && (
        <StickyBox place="side">
          <SettingsPanel
            settings={settings}
            onSettingsChange={handleSettingsChange}
          />
        </StickyBox>
      )}

      {hasSidePanel == false && (
        <StickyBox place="top">
          <SettingsDock
            settings={settings}
            onSettingsChange={handleSettingsChange}
          />
        </StickyBox>
      )}

      <View
        id="design-result"
        style={[styles.result, hasSidePanel && styles.resultBesidePanel]}
      >
        <View style={styles.resultTop}>
          <TextTabs
            chosenName={shownView}
            tabs={editorViews}
            onChoose={handleChooseView}
          />
          <Text style={styles.line}>{writeAdjustedLine(settings)}</Text>
        </View>

        {/* These two only hide, so what was typed or locked is still there. */}
        <View style={shownView != 'app' && styles.hidden}>
          <KitView kit={kit} onKitChange={onKitChange} />
        </View>

        {wasBoardOpened && (
          <View style={shownView != 'controls' && styles.hidden}>
            <WakingPart
              name="board"
              partProps={{ settings }}
              parts={lateViews}
              placeId="design-board"
            />
          </View>
        )}

        {shownView == 'wall' && (
          <WakingPart
            name="wall"
            partProps={{ settings }}
            parts={lateViews}
            placeId="design-wall"
          />
        )}

        {shownView == 'code' && (
          <View style={styles.code}>
            <Text style={styles.line}>{copy.codeLine}</Text>
            <CodeBox sample={writeDesignCode(settings)} />
            {listCodeNotes(settings).map(function showNote(note) {
              return (
                <Text key={note} style={styles.line}>
                  {note}
                </Text>
              )
            })}
            <EveryWord />
          </View>
        )}
      </View>
    </View>
  )
}

const editorViews: readonly { name: EditorView; title: string }[] = [
  { name: 'app', title: kitCopy.tab },
  { name: 'controls', title: copy.controlsTab },
  { name: 'wall', title: copy.wallTab },
  { name: 'code', title: copy.codeTab },
]

function listCodeNotes({ font, people, language, vibration }: DesignSettings) {
  const notes: string[] = []

  if (font != 'phone') {
    notes.push(copy.fontLine)
  }

  if (people != 'soft') {
    notes.push(copy.peopleLine.replaceAll('{look}', people))
  }

  if (language != 'english') {
    notes.push(copy.languageLine)
  }

  if (vibration == 'on') {
    notes.push(copy.vibrationLine)
  }

  return [...notes, copy.staticLine]
}

function writeAdjustedLine(settings: DesignSettings) {
  const adjustedBrand = findAdjustedBrand(settings)

  if (adjustedBrand == null) {
    return ''
  }

  if (adjustedBrand.page == 'light') {
    return copy.adjustedInLight.replace('{color}', adjustedBrand.color)
  }

  return copy.adjustedInDark.replace('{color}', adjustedBrand.color)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    editor: {
      width: '100%',
      gap: 20,
    },
    editorWithSidePanel: {
      flexDirection: 'row',
      gap: 40,
    },
    result: {
      gap: 12,
    },
    resultBesidePanel: {
      flex: 1,
      minWidth: 0,
    },
    resultTop: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: 16,
      rowGap: 8,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
    hidden: {
      display: 'none',
    },
    code: {
      gap: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
