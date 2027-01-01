import { Link } from 'expo-router'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestWindowWithRow } from '@/docs/window/window-widths'
import en from '@/en.json'
import type { ApiRow } from './api-parts'
import {
  type ApiFilter,
  type ApiPartSettings,
  type ApiSetting,
  matchesFilter,
  mentionsText,
  readApiParts,
} from './api-settings'
import { type Segment, Segments } from './segments'

const MOST_ROWS_WITHOUT_FOLD = 24
const ROWS_OF_FOLDED_PART = 6

const filterSegments: Segment<ApiFilter>[] = [
  { name: 'everything', label: en.apiEverything },
  { name: 'required', label: en.apiRequired },
  { name: 'options', label: en.apiOptions },
  { name: 'events', label: en.apiEvents },
]

interface ApiListProps {
  controlName: string
  rows: readonly ApiRow[]
  // The settings that people can change on the stage.
  triableNames: readonly string[]
  onTry: () => void
}

export function ApiList({
  controlName,
  rows,
  triableNames,
  onTry,
}: ApiListProps) {
  const [filter, setFilter] = useState<ApiFilter>('everything')
  const [typedText, setTypedText] = useState('')

  const allParts = readApiParts(controlName, rows)
  const isSearching = typedText.trim() != '' || filter != 'everything'

  const shownParts = allParts
    .map(function filterPart(part) {
      const settings = part.settings.filter(function isShown(setting) {
        return (
          matchesFilter(setting, filter) && mentionsText(setting, typedText)
        )
      })

      return { ...part, settings }
    })
    .filter(function hasSettings(part) {
      return part.settings.length > 0
    })

  return (
    <View style={styles.list}>
      <WindowBox id="api-tools" style={styles.tools} windowLooks={toolsLooks}>
        <WindowBox
          id="api-search"
          style={styles.search}
          windowLooks={searchLooks}
        >
          <Icon color="mutedForeground" height={16} name="search" width={16} />
          <TextInput
            accessibilityLabel={en.apiSearch}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={en.apiSearch}
            placeholderTextColor={design.mutedForeground}
            style={styles.searchInput}
            value={typedText}
            onChangeText={setTypedText}
          />
        </WindowBox>

        <Segments
          chosen={filter}
          label={en.apiFilter}
          segments={filterSegments}
          onChoose={setFilter}
        />
      </WindowBox>

      {shownParts.length == 0 && (
        <Text style={styles.nothing}>{en.apiNothing}</Text>
      )}

      {shownParts.map(function showPart(part) {
        return (
          <ApiPart
            key={part.partName}
            hasTitle={allParts.length > 1}
            isSearching={isSearching}
            part={part}
            triableNames={triableNames}
            onTry={onTry}
          />
        )
      })}
    </View>
  )
}

interface ApiPartProps {
  part: ApiPartSettings
  hasTitle: boolean
  isSearching: boolean
  triableNames: readonly string[]
  onTry: () => void
}

function ApiPart({
  part,
  hasTitle,
  isSearching,
  triableNames,
  onTry,
}: ApiPartProps) {
  const [isUnfolded, setIsUnfolded] = useState(false)

  const isLong = part.settings.length > MOST_ROWS_WITHOUT_FOLD
  const isFolded = isLong && isUnfolded == false && isSearching == false
  let foldLabel = en.apiShowLess

  if (isFolded) {
    foldLabel = en.apiShowAll.replace('{count}', String(part.settings.length))
  }

  function toggleFold() {
    setIsUnfolded(isUnfolded == false)
  }

  return (
    <View>
      {hasTitle && (
        <Text
          aria-level={3}
          role="heading"
          style={styles.partName}
          testID="part"
        >
          {part.partName}
        </Text>
      )}

      <View aria-hidden style={styles.names} testID="setting-names">
        <Text style={styles.columnName}>{en.apiName}</Text>
        <Text style={styles.columnName}>{en.apiMeaning}</Text>
        <Text style={styles.columnName}>{en.apiDefault}</Text>
      </View>

      <View role="list">
        {part.settings.map(function showSetting(setting, position) {
          const isBehindFold = isFolded && position >= ROWS_OF_FOLDED_PART

          return (
            <SettingRow
              key={setting.id}
              canTry={triableNames.includes(setting.name)}
              isHidden={isBehindFold}
              setting={setting}
              onTry={onTry}
            />
          )
        })}
      </View>

      {isLong && isSearching == false && (
        <Pressable
          aria-expanded={isUnfolded}
          role="button"
          style={styles.fold}
          onPress={toggleFold}
        >
          <Text style={styles.foldLabel}>{foldLabel}</Text>
        </Pressable>
      )}
    </View>
  )
}

interface SettingRowProps {
  setting: ApiSetting
  canTry: boolean
  // Still in the page, so the text for agents and a search engine find it.
  isHidden: boolean
  onTry: () => void
}

function SettingRow({ setting, canTry, isHidden, onTry }: SettingRowProps) {
  const { name, kinds, isRequired, defaultValue, meaning } = setting

  return (
    <View
      role="listitem"
      style={[styles.setting, isHidden && styles.hidden]}
      testID="setting"
    >
      <View style={styles.nameCell}>
        <Text style={styles.name} testID="setting-name">
          {name}
        </Text>
        {isRequired && (
          <Text style={styles.required} testID="setting-required">
            {en.apiRequired}
          </Text>
        )}
      </View>

      <View style={styles.meaningCell}>
        <View style={styles.kinds} testID="setting-kinds">
          {kinds.map(function showKind(kind) {
            return (
              <Text
                key={kind}
                style={[styles.kind, kinds.length > 1 && styles.choice]}
              >
                <KindName kind={kind} />
              </Text>
            )
          })}
        </View>
        {meaning != '' && (
          <Text style={styles.meaning} testID="setting-meaning">
            {meaning}
          </Text>
        )}
      </View>

      <View style={styles.defaultCell}>
        {defaultValue != null && (
          <Text style={styles.default} testID="setting-default">
            {defaultValue}
          </Text>
        )}
        {canTry && (
          <Pressable
            accessibilityLabel={en.apiTryLabel.replace('{name}', name)}
            hitSlop={8}
            role="button"
            style={styles.try}
            onPress={onTry}
          >
            <Text style={styles.tryLabel}>{en.apiTry}</Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

// The names of all entrances stand on one page instead of in every list.
function KindName({ kind }: { kind: string }) {
  if (kind == 'EntrancePreset') {
    return (
      <Link href="/components/entrance" style={styles.linkedKind}>
        {kind}
      </Link>
    )
  }

  return kind
}

const styles = StyleSheet.create({
  list: {
    gap: 28,
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  search: {
    width: 300,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    height: 42,
    color: design.foreground,
    fontSize: 14,
  },
  nothing: {
    padding: 40,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderStyle: 'dashed',
    color: design.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
  partName: {
    marginBottom: 12,
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: 14,
    fontWeight: '600',
  },
  names: {
    flexDirection: 'row',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  columnName: {
    color: design.mutedForeground,
    fontSize: 12,
    fontWeight: '500',
  },
  setting: {
    gap: 4,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  hidden: {
    display: 'none',
  },
  nameCell: {
    minWidth: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    alignSelf: 'flex-start',
    columnGap: 10,
    rowGap: 4,
  },
  name: {
    flexShrink: 1,
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 22,
  },
  required: {
    overflow: 'hidden',
    paddingHorizontal: 7,
    borderRadius: 6,
    backgroundColor: docsColors.accentSoft,
    color: docsColors.accent,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 20,
  },
  meaningCell: {
    minWidth: 0,
    gap: 5,
  },
  kinds: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  kind: {
    maxWidth: '100%',
    color: docsColors.codeName,
    fontFamily: pickCodeFont(),
    fontSize: 12.5,
    lineHeight: 22,
  },
  choice: {
    overflow: 'hidden',
    paddingHorizontal: 7,
    borderRadius: 6,
    backgroundColor: docsColors.fill,
  },
  linkedKind: {
    textDecorationLine: 'underline',
  },
  meaning: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  defaultCell: {
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  default: {
    flexShrink: 1,
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: 12.5,
    lineHeight: 22,
  },
  try: {
    height: 28,
    justifyContent: 'center',
    marginStart: 'auto',
    marginTop: -3,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 8,
    backgroundColor: docsColors.surface,
  },
  tryLabel: {
    color: design.foreground,
    fontSize: 12,
    fontWeight: '500',
  },
  fold: {
    height: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    marginTop: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: docsColors.fill,
  },
  foldLabel: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
  },
})

const toolsLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: { flexDirection: 'column', alignItems: 'stretch' },
  },
]

const searchLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { width: '100%' } },
]
