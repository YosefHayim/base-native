import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { listPanelSettings } from '@/docs/playground-section/drawing'
import type { Playground } from '@/docs/playground-section/playground'
import {
  isEntrance,
  type SettingValues,
} from '@/docs/playground-section/settings'
import { readStageColor } from '@/docs/theme/docs-colors'
import { ThemeScope } from '@/docs/theme/theme-scope'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { usePartBehindButton } from '@/docs/window/use-part-behind-button'
import { WakingPart } from '@/docs/window/waking-part'
import { WindowBox, WindowText } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithRow,
  narrowestWindowWithTopLinks,
  pageSide,
  pageSideLooks,
  pageStart,
} from '@/docs/window/window-widths'
import en from '@/en.json'
import { statistics } from '@/statistics/statistics'
import { CommandLine } from '../command-line'
import { pageFacts } from '../late-page-sections'
import { PageActions } from '../page-actions'
import { showWordsInAddress, writeSharedLink } from '../page-address'
import { saveDeviceChoice, useDeviceChoice } from './device-choice'
import { readDrawnEdges } from './drawn-size'
import { EarlyChoices } from './early-choices'
import { EarlyFit } from './early-fit'
import { readExampleValues } from './example-values'
import { createShownControl } from './first-control'
import { settingsDrawers } from './late-settings-drawer'
import {
  findUsualView,
  leaveOutDefaults,
  listAddressNames,
  noChoices,
  type PageChoices,
  type UsualView,
  writePageChoices,
} from './page-choices'
import {
  type PhoneChoice,
  savePhoneChoice,
  usePhoneChoice,
} from './phone-choice'
import {
  enterSettings,
  goBackToSettingsButton,
  listenForEscape,
} from './settings-focus'
import { StageCode } from './stage-code'
import { StageDock, type StageView } from './stage-dock'
import { StageLight } from './stage-light'
import {
  arrangeSettings,
  bringInNewStage,
  keepPictureOfSettings,
  keepPictureOfStage,
  keepPictureOfTheme,
  keepPlacesBelow,
  showStageAboveSettings,
} from './stage-movement'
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
  // What a link chose. The visitor goes on from there.
  linkedChoices?: PageChoices
  onSettingsToggle: () => void
}

// The address waits this long, because Safari allows only a few changes of it.
const SETTLE_MILLISECONDS = 300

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
  linkedChoices = noChoices,
  onSettingsToggle,
}: StageProps) {
  const pageTheme = usePageTheme()
  const savedDevice = useDeviceChoice()
  const savedPhones = usePhoneChoice()
  // The app on a phone shows a component by itself: it is on a phone already.
  const startsOnPhones = Platform.OS == 'web' || playground?.isScreen == true
  const firstDevice = startsOnPhones ? 'phone' : 'web'

  const [view, setView] = useState(linkedChoices.view ?? 'preview')
  const [ownDevice, setOwnDevice] = useState(readLinkedDevice(linkedChoices))
  const [ownPhones, setOwnPhones] = useState(linkedChoices.phones)
  const [ownTheme, setOwnTheme] = useState(linkedChoices.theme)
  const [isRightToLeft, setIsRightToLeft] = useState(
    linkedChoices.isRightToLeft,
  )
  const [playCount, setPlayCount] = useState(0)
  const [changedValues, setChangedValues] = useState(
    linkedChoices.changedValues,
  )
  const [shownControl] = useState(createShownControl)
  const { Part: SettingsDrawer, openWithPart } = usePartBehindButton(
    settingsDrawers,
    'settings',
  )

  // Chosen on this page or by its link, or else what this browser remembers.
  const device = ownDevice ?? savedDevice ?? firstDevice
  const phones = ownPhones ?? savedPhones
  const themeMode = ownTheme ?? pageTheme
  const hasSettingsShown =
    isSettingsOpen && playground != null && SettingsDrawer != null
  const { wordsBesideHeight, wordsRef, roomRef, measureWords, measureRoom } =
    useWordsBesideRoom()

  // Another window also asks for a new arrangement.
  useWindowDimensions()

  useEffect(function followInAddress() {
    if (Platform.OS != 'web') {
      return
    }

    const timer = setTimeout(function showChoices() {
      const usualView = findUsualView({ firstDevice, savedDevice, savedPhones })

      showWordsInAddress({
        path,
        chosenWords: listChosenWords(usualView),
        namesOfPage: listAddressNames(playground),
      })
    }, SETTLE_MILLISECONDS)

    return function stopTimer() {
      clearTimeout(timer)
    }
  })

  // What stands on the stage right now, so that others see the same. The dark
  // website around it belongs to the visitor and not to the link.
  function listChosenWords(usualView: UsualView) {
    let exampleValues: SettingValues = {}

    if (playground != null) {
      exampleValues = readExampleValues(playground, shownControl.read())
    }

    const choices = leaveOutDefaults(
      {
        view,
        device,
        phones,
        theme: ownTheme,
        isRightToLeft,
        changedValues,
      },
      { ...usualView, exampleValues },
    )

    return writePageChoices(choices, playground)
  }

  // The next browser may remember another device, so this one is always named.
  function readSharedLink() {
    return writeSharedLink(
      path,
      listChosenWords({ device: null, phones: null }),
    )
  }

  // Whatever changed, it is measured and moved before anybody sees it, but
  // after every part has fitted itself into its room.
  useLayoutEffect(function moveBeforeDrawing() {
    queueMicrotask(function moveStage() {
      bringInNewStage()
      arrangeSettings(hasSettingsShown)
    })
  })

  useLayoutEffect(
    function keepStageInView() {
      if (hasSettingsShown) {
        showStageAboveSettings()
      }
    },
    [hasSettingsShown],
  )

  function changeSetting(settingId: string, nextValue: unknown) {
    // The chosen entrance was pressed again, to see it once more.
    if (
      changedValues[settingId] == nextValue &&
      isEntranceOf(playground, settingId)
    ) {
      setPlayCount(playCount + 1)
    }

    // Once for each setting, however long somebody types or drags.
    if (settingId in changedValues == false) {
      statistics.count('setting_changed', { setting: settingId })
    }

    setChangedValues(function keepOtherChanges(currentValues) {
      return { ...currentValues, [settingId]: nextValue }
    })
  }

  // Everything on the stage is as it was at first.
  function resetSettings() {
    playAgain()
    setChangedValues({})
  }

  function toggleSettings() {
    keepPlacesBelow()

    if (hasSettingsShown) {
      keepPictureOfSettings(themeMode)
    }

    onSettingsToggle()

    if (hasSettingsShown == false) {
      requestAnimationFrame(enterSettings)
    }
  }

  useEffect(function closeSettingsWithEscape() {
    if (hasSettingsShown == false) {
      return
    }

    return listenForEscape(function leaveSettings() {
      toggleSettings()
      goBackToSettingsButton()
    })
  })

  function playAgain() {
    keepPictureOfStage(themeMode)
    setPlayCount(playCount + 1)
  }

  function toggleTheme() {
    keepPictureOfTheme(themeMode)

    // Back in the theme of the page, the stage follows the page again.
    if (themeMode != pageTheme) {
      setOwnTheme(null)

      return
    }

    if (themeMode == 'dark') {
      setOwnTheme('light')

      return
    }

    setOwnTheme('dark')
  }

  function choosePhones(nextPhones: PhoneChoice) {
    setOwnPhones(nextPhones)
    savePhoneChoice(nextPhones)
  }

  function toggleDirection() {
    keepPictureOfStage(themeMode)
    setIsRightToLeft(isRightToLeft == false)
  }

  function changeView(nextView: StageView) {
    if (nextView != view) {
      keepPictureOfStage(themeMode)
      setView(nextView)
    }
  }

  function changeDevice(nextDevice: StageDevice) {
    saveDeviceChoice(nextDevice)

    if (nextDevice != device || view == 'code') {
      keepPictureOfStage(themeMode)
      setOwnDevice(nextDevice)
      setView('preview')
    }

    if (nextDevice != device) {
      statistics.count('device_switched', { device: nextDevice })
    }
  }

  const stageState: StageState = {
    themeMode,
    direction: isRightToLeft ? 'rtl' : 'ltr',
    playCount,
    changedValues,
    shownControl,
    onChange: changeSetting,
  }

  return (
    <ThemeScope id="stage-theme" themeMode={ownTheme}>
      <DesignProvider {...readOwnColors(ownTheme)}>
        <View id="preview" style={styles.stage}>
          {/* First, because a slow page is drawn while it still loads. */}
          <EarlyChoices addressNames={listAddressNames(playground)} />
          <StageLight />

          <WindowBox
            id="stage-inner"
            style={styles.inner}
            windowLooks={innerLooks}
          >
            <WindowBox
              id={device == 'phone' ? 'stage-heading-beside' : 'stage-heading'}
              ref={wordsRef}
              style={styles.heading}
              windowLooks={headingLooks}
              onLayout={measureWords}
            >
              <View id="stage-words" style={styles.words}>
                <WindowText
                  aria-level={1}
                  id="stage-title"
                  role="heading"
                  style={styles.title}
                  windowLooks={titleLooks}
                >
                  {title}
                </WindowText>
                <Text
                  id="stage-description"
                  style={styles.description}
                  testID="description"
                >
                  {description}
                </Text>
                <WakingPart
                  name="facts"
                  partProps={{ installCommand, place: 'heading' }}
                  parts={pageFacts}
                  placeId="facts-in-heading"
                />
              </View>

              <WindowBox
                id="stage-actions"
                style={styles.actions}
                windowLooks={actionsLooks}
              >
                <WindowBox
                  id="stage-command"
                  style={styles.command}
                  windowLooks={commandLooks}
                >
                  <CommandLine command={installCommand} />
                </WindowBox>
                <PageActions path={path} readSharedLink={readSharedLink} />
              </WindowBox>
            </WindowBox>

            <View
              ref={roomRef}
              id="stage-middle"
              style={styles.middle}
              onLayout={measureRoom}
            >
              <View
                inert={view == 'code'}
                style={[
                  styles.objectSide,
                  view == 'code' && styles.hiddenObject,
                ]}
              >
                {/* The headings of the app in the phone stand below this one. */}
                <Text aria-level={2} role="heading" style={styles.onlyHeard}>
                  {en.sectionPreview}
                </Text>
                <StageObject
                  chosenPhones={phones}
                  device={device}
                  playground={playground}
                  showcase={showcase}
                  stageState={stageState}
                  title={title}
                  wordsBesideHeight={wordsBesideHeight}
                  onPhonesChoose={choosePhones}
                />
              </View>

              {view == 'code' && (
                <WindowBox
                  id="stage-code-side"
                  style={[
                    styles.objectSide,
                    { marginTop: wordsBesideHeight },
                    hasSettingsShown && styles.codeBesideSettings,
                  ]}
                  windowLooks={codeSideLooks}
                >
                  <StageCode
                    changedValues={changedValues}
                    codeSample={codeSample}
                    fileName={`${path.split('/').at(-1)}-sample.tsx`}
                    installCommand={installCommand}
                    playground={playground}
                    shownControl={shownControl}
                  />
                </WindowBox>
              )}
            </View>

            {hasSettingsShown && (
              <SettingsDrawer
                changedValues={changedValues}
                playground={playground}
                shownControl={shownControl}
                onChange={changeSetting}
                onReset={resetSettings}
              />
            )}

            <StageDock
              device={device}
              hasSettings={playground != null}
              isDark={themeMode == 'dark'}
              isRightToLeft={isRightToLeft}
              isSettingsOpen={isSettingsOpen}
              view={view}
              onDarkToggle={toggleTheme}
              onDeviceChange={changeDevice}
              onDirectionToggle={toggleDirection}
              onPlayAgain={playAgain}
              onSettingsToggle={function openOrClose() {
                openWithPart(toggleSettings)
              }}
              onViewChange={changeView}
            />

            {/* What just left the stage, while it fades. */}
            <View aria-hidden id="stage-pictures" style={styles.pictures} />
          </WindowBox>

          <EarlyFit hasHint={playground?.isScreen == true} />
        </View>
      </DesignProvider>
    </ThemeScope>
  )
}

// A link that names phones wants them to be seen.
function readLinkedDevice({ device, phones }: PageChoices): StageDevice | null {
  if (device == null && phones != null) {
    return 'phone'
  }

  return device
}

// Until somebody presses the moon, the stage uses the colors of the page. They
// stand in the built page, so the first drawing already has them.
function readOwnColors(ownTheme: ThemeMode | null) {
  if (ownTheme == null) {
    return {}
  }

  return { colorMode: ownTheme }
}

function isEntranceOf(playground: Playground | null, settingId: string) {
  if (playground == null) {
    return false
  }

  const setting = listPanelSettings(playground).find(function hasId({ id }) {
    return id == settingId
  })

  return setting != null && isEntrance(setting)
}

// How far the words reach down into the room of the component. In narrow windows
// they stand above it, and the answer is zero.
function useWordsBesideRoom() {
  const wordsRef = useRef<ComponentRef<typeof View>>(null)
  const roomRef = useRef<ComponentRef<typeof View>>(null)
  const [wordsBottom, setWordsBottom] = useState(0)
  const [roomTop, setRoomTop] = useState(0)

  function keepEdges(nextWordsBottom: number, nextRoomTop: number) {
    setWordsBottom(nextWordsBottom)
    setRoomTop(nextRoomTop)
  }

  // Known before the drawing is seen, so the phones don't move aside later.
  useLayoutEffect(function measureBeforeDrawing() {
    const words = readDrawnEdges(wordsRef.current)
    const room = readDrawnEdges(roomRef.current)

    if (words != null && room != null) {
      keepEdges(words.bottom, room.top)
    }
  })

  return {
    wordsBesideHeight: Math.max(0, wordsBottom - roomTop),
    wordsRef,
    roomRef,
    measureWords: function measureWords({ nativeEvent }: LayoutChangeEvent) {
      setWordsBottom(nativeEvent.layout.y + nativeEvent.layout.height)
    },
    measureRoom: function measureRoom({ nativeEvent }: LayoutChangeEvent) {
      setRoomTop(nativeEvent.layout.y)
    },
  }
}

const styles = StyleSheet.create({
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
  },
  objectSide: {
    flexGrow: 1,
    minWidth: 0,
  },
  onlyHeard: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
  // On the web it keeps its place and its size, so nothing in it starts over.
  hiddenObject: Platform.select({
    web: { opacity: 0 },
    default: { display: 'none' },
  }),
  codeBesideSettings: {
    paddingEnd: 336,
  },
  pictures: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    zIndex: 1,
    pointerEvents: 'none',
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

const codeSideLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { paddingInlineEnd: 0 } },
]
