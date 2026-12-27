import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import { useState } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import copy from '@/copy/theme-editor.json'
import { CodeBox } from '@/docs/code-box'

import { writeThemeCode } from './code'
import { EveryWord } from './every-word'
import type { SettingsControl } from './setting-choice'
import { findAdjustedBrand, type ThemeSettings } from './settings'
import { SettingsDock } from './settings-dock'
import { SettingsPanel } from './settings-panel'
import { StickyBox } from './sticky-box'
import { TextTabs } from './text-tabs'
import { ThemedBoard } from './themed-board'
import { ThemedWall } from './themed-wall'

type EditorView = 'controls' | 'wall' | 'code'

const narrowestWindowWithSidePanel = 1180

export function ThemeEditor({ settings, onSettingsChange }: SettingsControl) {
  const looks = useLooks(describeLooks)
  const [shownView, setShownView] = useState<EditorView>('controls')

  const viewport = useWindowDimensions()
  const hasSidePanel = viewport.width >= narrowestWindowWithSidePanel

  return (
    <View style={[looks.editor, hasSidePanel && looks.editorWithSidePanel]}>
      {hasSidePanel && (
        <StickyBox place="side">
          <SettingsPanel
            settings={settings}
            onSettingsChange={onSettingsChange}
          />
        </StickyBox>
      )}

      {hasSidePanel == false && (
        <StickyBox place="top">
          <SettingsDock
            settings={settings}
            onSettingsChange={onSettingsChange}
          />
        </StickyBox>
      )}

      <View
        id="theme-result"
        style={[looks.result, hasSidePanel && looks.resultBesidePanel]}
      >
        <View style={looks.resultTop}>
          <TextTabs
            chosenName={shownView}
            tabs={editorViews}
            onChoose={setShownView}
          />
          <Text style={looks.line}>{writeAdjustedLine(settings)}</Text>
        </View>

        {/* The board only hides, so what was typed in it is still there. */}
        <View style={shownView != 'controls' && looks.hidden}>
          <ThemedBoard settings={settings} />
        </View>

        {shownView == 'wall' && <ThemedWall settings={settings} />}

        {shownView == 'code' && (
          <View style={looks.code}>
            <Text style={looks.line}>{copy.codeLine}</Text>
            <CodeBox sample={writeThemeCode(settings)} />
            {listCodeNotes(settings).map(function showNote(note) {
              return (
                <Text key={note} style={looks.line}>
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
  { name: 'controls', title: copy.controlsTab },
  { name: 'wall', title: copy.wallTab },
  { name: 'code', title: copy.codeTab },
]

function listCodeNotes({ font, language, vibration }: ThemeSettings) {
  const notes: string[] = []

  if (font != 'phone') {
    notes.push(copy.fontLine)
  }

  if (language != 'english') {
    notes.push(copy.languageLine)
  }

  if (vibration == 'on') {
    notes.push(copy.vibrationLine)
  }

  return [...notes, copy.staticLine]
}

function writeAdjustedLine(settings: ThemeSettings) {
  const adjustedBrand = findAdjustedBrand(settings)

  if (adjustedBrand == null) {
    return ''
  }

  if (adjustedBrand.page == 'light') {
    return copy.adjustedInLight.replace('{color}', adjustedBrand.color)
  }

  return copy.adjustedInDark.replace('{color}', adjustedBrand.color)
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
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
      color: theme.mutedForeground,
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

  return looks
}

prepareLooks(describeLooks)
