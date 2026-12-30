import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { useFieldFocus } from '../hooks/use-field-focus'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { FlyingPicture } from '../media/flying-picture'
import type { DrawnPerson } from '../people/people-description'
import { Text, TextInput } from '../words-and-labels/text'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { ScreenMoment } from './screen-moment'
import { ScreenPicture } from './screen-picture'
import { ScreenRowArrow, ScreenRowGroup } from './screen-row'
import {
  countSettings,
  findSettings,
  type SettingsGroup,
} from './settings-rows'
import { SettingsScreenRow } from './settings-screen-row'

export type { SettingsGroup, SettingsRow } from './settings-rows'

export interface SettingsWords
  extends Pick<SharedWords, 'back' | 'clearSearch'> {
  title: string
  searchSettings: string
  // {searched} becomes what was typed.
  nothingFound: string
  failed: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    settingsScreen: SettingsWords
  }
}

const englishWords = {
  title: 'Settings',
  searchSettings: 'Search settings',
  nothingFound: 'Nothing here is called “{searched}”',
  failed: "That didn't go through. Check your connection and try again.",
}

export interface SettingsPerson {
  name: string
  // Such as an email, so people know which account they are in.
  line?: string
  // A photo of any size, cut round. Without it, the name gets its own drawing.
  picture?: ReactNode
  // How that drawing looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  onPress?: () => void
}

interface SettingsScreenProps {
  groups: readonly SettingsGroup[]
  person?: SettingsPerson
  // Stands at the very end, such as Version 4.2.
  version?: string
  words?: Partial<SettingsWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onBack?: (() => void) | undefined
}

// With fewer rows, looking is faster than typing.
const ROWS_THAT_NEED_SEARCH = 9

export function SettingsScreen({
  groups,
  person,
  version,
  words: passedWords,
  picture,
  insets,
  style,
  onBack,
}: SettingsScreenProps) {
  const words = useWords('settingsScreen', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const [searched, setSearched] = useState('')

  const needsSearch = countSettings(groups) >= ROWS_THAT_NEED_SEARCH
  const isSearching = searched.trim() != ''
  const shownGroups = findSettings(groups, searched)
  const isNothingFound = isSearching && shownGroups.length == 0

  return (
    <ScreenFrame
      words={{ back: words.back }}
      insets={insets}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      {needsSearch && (
        <SettingsSearch
          searched={searched}
          words={words}
          onChange={setSearched}
        />
      )}

      {person != null && isSearching == false && <PersonRow person={person} />}

      {shownGroups.map(function drawGroup(group) {
        return (
          <ScreenRowGroup key={group.id} note={group.note} title={group.title}>
            {group.rows.map(function drawRow(row) {
              return (
                <SettingsScreenRow
                  failedMessage={words.failed}
                  isSearched={isSearching}
                  key={row.id}
                  row={row}
                />
              )
            })}
          </ScreenRowGroup>
        )
      })}

      <View
        accessibilityLiveRegion="polite"
        style={isNothingFound && styles.wholeRoom}
      >
        {isNothingFound && (
          <ScreenMoment
            size="small"
            title={words.nothingFound.split('{searched}').join(searched.trim())}
          />
        )}
      </View>

      {version != null && isSearching == false && (
        <Text
          selectable={true}
          style={[styles.version, { paddingBottom: insets?.bottom }]}
        >
          {version}
        </Text>
      )}
    </ScreenFrame>
  )
}

interface SettingsSearchProps {
  searched: string
  words: SettingsWords
  onChange: (searched: string) => void
}

function SettingsSearch({ searched, words, onChange }: SettingsSearchProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const { isFocused, enterField, leaveField } = useFieldFocus()

  function clearSearch() {
    onChange('')
  }

  return (
    <View style={[styles.search, isFocused && styles.searchFocused]}>
      <Icon
        color={design.mutedForeground}
        height={20}
        name="search"
        width={20}
      />
      <TextInput
        accessibilityLabel={words.searchSettings}
        autoCapitalize="none"
        autoCorrect={false}
        inputMode="search"
        placeholder={words.searchSettings}
        placeholderTextColor={design.mutedForeground}
        returnKeyType="search"
        style={[styles.searchInput, isRightToLeft && styles.searchFromTheRight]}
        value={searched}
        onBlur={leaveField}
        onChangeText={onChange}
        onFocus={enterField}
      />
      {searched != '' && (
        <Pressable
          accessibilityLabel={words.clearSearch}
          accessibilityRole="button"
          style={styles.clear}
          onPress={clearSearch}
        >
          <Icon
            color={design.mutedForeground}
            height={18}
            name="close"
            width={18}
          />
        </Pressable>
      )}
    </View>
  )
}

interface PersonRowProps {
  person: SettingsPerson
}

const PICTURE_SIDE = 56

function PersonRow({ person }: PersonRowProps) {
  const styles = useStyles(createStyles)

  const inside = (
    <>
      <View aria-hidden>
        <FlyingPicture id={person.flyingPictureId} side={PICTURE_SIDE}>
          <ScreenPicture
            name={person.name}
            person={person.person}
            picture={person.picture}
            side={PICTURE_SIDE}
          />
        </FlyingPicture>
      </View>
      <View style={styles.personWords}>
        <Text style={styles.personName}>{person.name}</Text>
        {person.line != null && (
          <Text style={styles.quietWords}>{person.line}</Text>
        )}
      </View>
    </>
  )

  if (person.onPress == null) {
    return <View style={styles.person}>{inside}</View>
  }

  function pickPersonLook({ pressed }: PressableStateCallbackType) {
    return [styles.person, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={person.name}
      accessibilityRole="button"
      style={pickPersonLook}
      onPress={person.onPress}
    >
      {inside}
      <ScreenRowArrow />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    search: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: 14,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
    },
    searchFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    searchInput: {
      flex: 1,
      minHeight: 48,
      paddingHorizontal: 10,
      color: design.foreground,
      // A smaller size makes Safari on iPhone zoom into the field.
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    searchFromTheRight: {
      textAlign: 'right',
    },
    clear: {
      width: 44,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    person: {
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    pressed: {
      opacity: 0.55,
    },
    personWords: {
      flex: 1,
      gap: 2,
    },
    personName: {
      color: design.foreground,
      fontSize: 18,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 24,
    },
    wholeRoom: {
      flexGrow: 1,
    },
    quietWords: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    version: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
