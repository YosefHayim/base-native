import { useEffect, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Icon,
  type IconGroup,
  type IconName,
  listIconGroups,
} from 'touchmade/icon'
import { SearchBar } from 'touchmade/search-bar'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/icon.json'
import { findIcons } from '@/docs/catalogue/find-icons'
import { writeClipboardSample } from '@/docs/component-page/copy-code-button'
import { copyOnDevice } from '@/docs/component-page/copy-on-device'
import { docsColors } from '@/docs/theme/docs-colors'
import { useWidthOfWindow } from '@/docs/window/width-of-window'

const iconGroups = listIconGroups()
const sizeChoices = ['16', '24', '32']
const thicknessChoices = ['1.5', '2', '2.5']
const copiedMilliseconds = 1600
const phoneWidth = 640

interface CopyAttempt {
  hasCopied: boolean
  iconName: IconName
}

interface IconLook {
  size: number
  strokeWidth: number
}

export function IconShowcase() {
  const windowWidth = useWidthOfWindow()
  const [typedText, setTypedText] = useState('')
  const [size, setSize] = useState('24')
  const [thickness, setThickness] = useState('1.5')
  const [copyAttempt, setCopyAttempt] = useState<CopyAttempt | null>(null)

  const foundGroups = findIcons(iconGroups, typedText)
  const isPhone = windowWidth < phoneWidth
  const iconLook = { size: Number(size), strokeWidth: Number(thickness) }

  useEffect(
    function forgetCopyAfterAWhile() {
      if (copyAttempt == null) {
        return
      }

      const copiedTimer = setTimeout(function forgetCopy() {
        setCopyAttempt(null)
      }, copiedMilliseconds)

      return function stopWaiting() {
        clearTimeout(copiedTimer)
      }
    },
    [copyAttempt],
  )

  async function handleIconPress(iconName: IconName) {
    const hasCopied = await copyIconCode(iconName)

    setCopyAttempt({ hasCopied, iconName })
  }

  return (
    <View style={[styles.sheet, isPhone && styles.phoneSheet]}>
      <View style={styles.tools}>
        <SearchBar
          entrance="none"
          label={copy.searchLabel}
          placeholder={copy.searchLabel}
          showCancel={false}
          value={typedText}
          onChangeText={setTypedText}
        />

        <View style={styles.choices}>
          <LookChoice
            choices={sizeChoices}
            chosen={size}
            label={copy.sizeLabel}
            onChoose={setSize}
          />
          <LookChoice
            choices={thicknessChoices}
            chosen={thickness}
            label={copy.thicknessLabel}
            onChoose={setThickness}
          />
        </View>

        <Text aria-live="polite" style={styles.hint}>
          {describeCopy(copyAttempt)}
        </Text>
      </View>

      {foundGroups.map(function showGroup(group) {
        return (
          <IconGroupSection
            copyAttempt={copyAttempt}
            group={group}
            iconLook={iconLook}
            isPhone={isPhone}
            key={group.name}
            onIconPress={handleIconPress}
          />
        )
      })}

      {foundGroups.length == 0 && (
        <View aria-live="polite" style={styles.empty}>
          <Text style={styles.emptyTitle}>
            {`${copy.emptyTitle} “${typedText.trim()}”`}
          </Text>
          <Text style={styles.hint}>{copy.emptyLine}</Text>
        </View>
      )}
    </View>
  )
}

interface LookChoiceProps {
  choices: readonly string[]
  chosen: string
  label: string
  onChoose: (choice: string) => void
}

function LookChoice({ choices, chosen, label, onChoose }: LookChoiceProps) {
  function handleValueChange(choice: string) {
    // Pressing the chosen one again reports no choice at all.
    if (choice != '') {
      onChoose(choice)
    }
  }

  return (
    <View accessibilityLabel={label} role="group" style={styles.choice}>
      <Text style={styles.hint}>{label}</Text>

      <ToggleGroup
        entrance="none"
        size="sm"
        type="single"
        value={chosen}
        variant="outline"
        onValueChange={handleValueChange}
      >
        {choices.map(function showChoice(choice) {
          return (
            <ToggleGroupItem key={choice} value={choice}>
              {choice}
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>
    </View>
  )
}

interface IconGroupSectionProps {
  copyAttempt: CopyAttempt | null
  group: IconGroup
  iconLook: IconLook
  isPhone: boolean
  onIconPress: (iconName: IconName) => void
}

function IconGroupSection({
  copyAttempt,
  group,
  iconLook,
  isPhone,
  onIconPress,
}: IconGroupSectionProps) {
  return (
    <View style={styles.group}>
      <Text aria-level={2} role="heading" style={styles.groupTitle}>
        {copy.groupTitles[group.name]}
      </Text>

      <View style={styles.grid}>
        {group.iconNames.map(function showIcon(iconName) {
          return (
            <View
              key={iconName}
              style={[styles.cell, isPhone && styles.phoneCell]}
            >
              <IconButton
                copyAttempt={copyAttempt}
                iconLook={iconLook}
                iconName={iconName}
                onIconPress={onIconPress}
              />
            </View>
          )
        })}
      </View>
    </View>
  )
}

interface IconButtonProps {
  copyAttempt: CopyAttempt | null
  iconLook: IconLook
  iconName: IconName
  onIconPress: (iconName: IconName) => void
}

function IconButton({
  copyAttempt,
  iconLook,
  iconName,
  onIconPress,
}: IconButtonProps) {
  const [isHovered, setIsHovered] = useState(false)
  const wasPressed = copyAttempt?.iconName == iconName

  function handleHoverIn() {
    setIsHovered(true)
  }

  function handleHoverOut() {
    setIsHovered(false)
  }

  function handlePress() {
    onIconPress(iconName)
  }

  return (
    <Pressable
      accessibilityLabel={`${copy.copyLabel} ${iconName}`}
      accessibilityRole="button"
      style={[
        styles.icon,
        isHovered && styles.hoveredIcon,
        wasPressed && styles.pressedIcon,
      ]}
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={handlePress}
    >
      <View style={styles.drawing}>
        <Icon
          name={iconName}
          strokeWidth={iconLook.strokeWidth}
          width={iconLook.size}
        />
      </View>

      {wasPressed && (
        <Text numberOfLines={1} style={[styles.name, styles.pressedName]}>
          {pickPressedWord(copyAttempt.hasCopied)}
        </Text>
      )}

      {wasPressed == false && (
        <Text numberOfLines={1} style={styles.name}>
          {iconName}
        </Text>
      )}
    </Pressable>
  )
}

function writeIconCode(iconName: IconName): string {
  return `<Icon name="${iconName}" />`
}

async function copyIconCode(iconName: IconName): Promise<boolean> {
  const code = writeIconCode(iconName)

  if (Platform.OS == 'web') {
    return writeClipboardSample(code)
  }

  copyOnDevice(code)

  return true
}

function describeCopy(copyAttempt: CopyAttempt | null): string {
  if (copyAttempt == null) {
    return copy.pressHint
  }

  if (copyAttempt.hasCopied) {
    return `${copy.copied} ${writeIconCode(copyAttempt.iconName)}`
  }

  return copy.copyFailed
}

function pickPressedWord(hasCopied: boolean): string {
  if (hasCopied) {
    return copy.copied
  }

  return copy.notCopied
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    gap: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  phoneSheet: {
    paddingHorizontal: 8,
    paddingVertical: 16,
  },
  tools: {
    gap: 16,
    paddingHorizontal: 6,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 28,
    rowGap: 12,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  group: {
    gap: 10,
  },
  groupTitle: {
    paddingHorizontal: 6,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.285%',
  },
  phoneCell: {
    width: '33.333%',
  },
  icon: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    paddingBottom: 10,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  hoveredIcon: {
    backgroundColor: design.secondary,
  },
  pressedIcon: {
    backgroundColor: docsColors.accentSoft,
  },
  drawing: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    color: design.mutedForeground,
    fontSize: 11.5,
    lineHeight: 16,
  },
  pressedName: {
    color: docsColors.accent,
    fontWeight: '500',
  },
  empty: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 48,
  },
  emptyTitle: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
})
