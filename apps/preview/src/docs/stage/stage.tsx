import { type ReactNode, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import type { ThemeMode } from 'touchmade/theme-toggle'

import en from '@/en.json'

import { CommandLine } from '../command-line'
import { docsColors, readStageColor } from '../docs-colors'
import { Facts } from '../facts'
import { PageActions } from '../page-actions'
import { writeCodeSample } from '../playground-section/code-sample'
import {
  drawWithSettings,
  listPanelSettings,
  readStartValues,
} from '../playground-section/drawing'
import type { Playground } from '../playground-section/playground'
import { isEntrance, type SettingValues } from '../playground-section/settings'
import { SettingsPanel } from '../playground-section/settings-panel'
import { ThemeScope } from '../theme-scope'
import { usePageTheme } from '../use-page-theme'
import { WindowBox, WindowText } from '../window-box'
import type { WindowLook } from '../window-look'
import {
  narrowestWindowWithRow,
  narrowestWindowWithTopLinks,
  pageSide,
  pageSideLooks,
  pageStart,
} from '../window-widths'
import { CodeSheet } from './code-sheet'
import { StageDock, type StageView } from './stage-dock'
import { StageLight } from './stage-light'
import { StageObject } from './stage-object'
import type { StageDevice, StageState } from './stage-state'

interface StageProps {
  title: string
  description: string
  // Without the address of the site, such as "/components/button".
  path: string
  installCommand: string
  codeSample: string
  showcase: ReactNode
  playground: Playground | null
  isSettingsOpen: boolean
  onSettingsToggle: () => void
}

// The top of a component page: the component itself in one lit room, and
// everything around it that changes how it looks.
export function Stage({
  title,
  description,
  path,
  installCommand,
  codeSample,
  showcase,
  playground,
  isSettingsOpen,
  onSettingsToggle,
}: StageProps) {
  const pageTheme = usePageTheme()
  const isScreen = playground?.isScreen == true

  const [view, setView] = useState<StageView>('preview')
  const [device, setDevice] = useState<StageDevice>(isScreen ? 'phone' : 'web')
  const [ownTheme, setOwnTheme] = useState<ThemeMode | null>(null)
  const [isRightToLeft, setIsRightToLeft] = useState(false)
  const [playCount, setPlayCount] = useState(0)
  const [changedValues, setChangedValues] = useState<SettingValues>({})

  const themeMode = ownTheme ?? pageTheme
  const hasChanges = Object.keys(changedValues).length > 0
  const isTryingSettings = isSettingsOpen || hasChanges
  const isPhoneBesideWords =
    view == 'preview' && device == 'phone' && isSettingsOpen == false
  const wordsBesideRoom = useWordsBesideRoom()

  function playAgain() {
    setPlayCount(playCount + 1)
  }

  function changeSetting(settingId: string, nextValue: unknown) {
    setChangedValues(function keepOtherChanges(currentValues) {
      return { ...currentValues, [settingId]: nextValue }
    })

    // An entrance only shows when the component comes in again.
    if (isEntranceSetting(playground, settingId)) {
      playAgain()
    }
  }

  function resetSettings() {
    setChangedValues({})
    playAgain()
  }

  function toggleTheme() {
    if (themeMode == 'dark') {
      setOwnTheme('light')

      return
    }

    setOwnTheme('dark')
  }

  function changeDevice(nextDevice: StageDevice) {
    setDevice(nextDevice)
    setView('preview')
  }

  const stageState: StageState = {
    themeMode,
    direction: isRightToLeft ? 'rtl' : 'ltr',
    playCount,
    isTryingSettings,
    changedValues,
    onChange: changeSetting,
  }

  return (
    <ThemeScope themeMode={ownTheme}>
      <DesignProvider {...readOwnColors(ownTheme)}>
        <View id="preview" style={looks.stage}>
          <StageLight />

          <WindowBox
            id="stage-inner"
            style={looks.inner}
            windowLooks={innerLooks}
          >
            <WindowBox
              id={isPhoneBesideWords ? 'stage-heading-beside' : 'stage-heading'}
              style={looks.heading}
              windowLooks={headingLooks}
              onLayout={wordsBesideRoom.measureWords}
            >
              <View id="stage-words" style={looks.words}>
                <WindowText
                  aria-level={1}
                  id="stage-title"
                  role="heading"
                  style={looks.title}
                  windowLooks={titleLooks}
                >
                  {title}
                </WindowText>
                <Text
                  id="stage-description"
                  style={looks.description}
                  testID="description"
                >
                  {description}
                </Text>
                <Facts installCommand={installCommand} place="heading" />
              </View>

              <WindowBox
                id="stage-actions"
                style={looks.actions}
                windowLooks={actionsLooks}
              >
                <WindowBox
                  id="stage-command"
                  style={looks.command}
                  windowLooks={commandLooks}
                >
                  <CommandLine command={installCommand} />
                </WindowBox>
                <PageActions path={path} />
              </WindowBox>
            </WindowBox>

            <WindowBox
              id="stage-middle"
              style={looks.middle}
              windowLooks={middleLooks}
              onLayout={wordsBesideRoom.measureRoom}
            >
              <View
                style={[looks.objectSide, view == 'code' && looks.hiddenObject]}
              >
                <StageObject
                  device={device}
                  playground={playground}
                  showcase={showcase}
                  stageState={stageState}
                  title={title}
                  wordsBesideHeight={wordsBesideRoom.height}
                />
              </View>

              {view == 'code' && (
                <View style={looks.objectSide}>
                  <CodeSheet
                    fileName={`${path.split('/').at(-1)}-sample.tsx`}
                    installCommand={installCommand}
                    sample={pickSample({
                      codeSample,
                      playground,
                      isTryingSettings,
                      changedValues,
                    })}
                  />
                </View>
              )}

              {isSettingsOpen && playground != null && (
                <WindowBox
                  accessibilityLabel={en.playgroundSettings}
                  id="stage-settings"
                  role="complementary"
                  style={looks.settings}
                  windowLooks={settingsLooks}
                >
                  <SettingsPanel
                    layout="below"
                    settings={listPanelSettings(playground)}
                    shownValues={{
                      ...readStartValues(playground),
                      ...changedValues,
                    }}
                    onChange={changeSetting}
                    onReset={resetSettings}
                  />
                </WindowBox>
              )}
            </WindowBox>

            <StageDock
              device={device}
              hasSettings={playground != null}
              isDark={themeMode == 'dark'}
              isRightToLeft={isRightToLeft}
              isSettingsOpen={isSettingsOpen}
              view={view}
              onDarkToggle={toggleTheme}
              onDeviceChange={changeDevice}
              onDirectionToggle={function toggleDirection() {
                setIsRightToLeft(isRightToLeft == false)
              }}
              onPlayAgain={playAgain}
              onSettingsToggle={onSettingsToggle}
              onViewChange={setView}
            />
          </WindowBox>
        </View>
      </DesignProvider>
    </ThemeScope>
  )
}

// Until somebody presses the moon, the stage uses the colors of the page. They
// stand in the built page, so the first drawing already has them.
function readOwnColors(ownTheme: ThemeMode | null) {
  if (ownTheme == null) {
    return {}
  }

  return { colorMode: ownTheme }
}

// How far the words reach down into the room of the component. In narrow windows
// they stand above it, and the answer is zero.
function useWordsBesideRoom() {
  const [wordsBottom, setWordsBottom] = useState(0)
  const [roomTop, setRoomTop] = useState(0)

  return {
    height: Math.max(0, wordsBottom - roomTop),
    measureWords: function measureWords({ nativeEvent }: LayoutChangeEvent) {
      setWordsBottom(nativeEvent.layout.y + nativeEvent.layout.height)
    },
    measureRoom: function measureRoom({ nativeEvent }: LayoutChangeEvent) {
      setRoomTop(nativeEvent.layout.y)
    },
  }
}

function isEntranceSetting(playground: Playground | null, settingId: string) {
  if (playground == null) {
    return false
  }

  return listPanelSettings(playground).some(function isIt(setting) {
    return setting.id == settingId && isEntrance(setting)
  })
}

interface ShownSample {
  codeSample: string
  playground: Playground | null
  isTryingSettings: boolean
  changedValues: SettingValues
}

function pickSample({
  codeSample,
  playground,
  isTryingSettings,
  changedValues,
}: ShownSample) {
  if (playground == null || isTryingSettings == false) {
    return codeSample
  }

  return writeCodeSample(
    playground,
    drawWithSettings(playground, changedValues),
  )
}

const looks = StyleSheet.create({
  stage: {
    flex: 1,
    minWidth: 0,
    minHeight: 640,
    backgroundColor: readStageColor('wall'),
  },
  inner: {
    flexGrow: 1,
    gap: 20,
    paddingStart: pageStart,
    paddingEnd: pageSide,
    paddingTop: 28,
    paddingBottom: 24,
  },
  heading: {
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 32,
    pointerEvents: 'box-none',
  },
  words: {
    flexShrink: 1,
    minWidth: 0,
    maxWidth: 640,
  },
  title: {
    color: design.foreground,
    fontSize: 38,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 42,
  },
  description: {
    maxWidth: 600,
    marginTop: 8,
    color: readStageColor('stageWords'),
    fontSize: 15,
    lineHeight: 23,
  },
  actions: {
    flexShrink: 0,
    maxWidth: 420,
    gap: 8,
  },
  command: {
    minWidth: 0,
  },
  middle: {
    zIndex: 1,
    flexGrow: 1,
    flexDirection: 'row',
    gap: 16,
  },
  objectSide: {
    flex: 1,
    minWidth: 0,
  },
  hiddenObject: {
    display: 'none',
  },
  settings: {
    width: 312,
    maxHeight: 560,
    overflow: 'scroll',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: readStageColor('seeThroughSurface'),
    boxShadow: `0px 30px 60px -34px ${readStageColor('stageShade')}`,
  },
})

const innerLooks: WindowLook[] = [
  ...pageSideLooks,
  {
    below: narrowestWindowWithRow,
    look: { gap: 16, paddingTop: 24, paddingBottom: 16 },
  },
]

const headingLooks: WindowLook[] = [
  {
    below: narrowestWindowWithTopLinks,
    look: { flexDirection: 'column', alignItems: 'stretch', gap: 16 },
  },
]

const titleLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { fontSize: 32, lineHeight: 38 } },
]

const actionsLooks: WindowLook[] = [
  {
    below: narrowestWindowWithTopLinks,
    look: { flexDirection: 'row', flexWrap: 'wrap', maxWidth: '100%' },
  },
]

const commandLooks: WindowLook[] = [
  {
    below: narrowestWindowWithTopLinks,
    look: { flexGrow: 1, flexShrink: 1, flexBasis: 260 },
  },
  { below: narrowestWindowWithRow, look: { flexBasis: '100%' } },
]

const middleLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { flexDirection: 'column' } },
]

const settingsLooks: WindowLook[] = [
  {
    below: narrowestWindowWithTopLinks,
    look: { width: '100%', maxHeight: 'none' },
  },
]
