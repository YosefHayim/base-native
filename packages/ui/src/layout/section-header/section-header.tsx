import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'

import { Button } from '../../buttons/button/button'
import { drawFocusRing } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { Icon } from '../../icons/icon/icon'
import { CloseIcon } from '../../icons/single/close-glyph'
import { SearchIcon } from '../../icons/single/search-glyph'
import { Entrance } from '../../motion/entrance/entrance'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import {
  ActionFit,
  SearchFieldBox,
  type SectionHeaderAction,
  type SectionHeaderProps,
  useSectionHeader,
} from './parts'

export type { SectionHeaderAction } from './parts'
export { englishWords } from './words'

// The title never leaves. It steps back into one small line, above the search or
// at the top of the list, and what comes takes its place.
export function SectionHeader(settings: SectionHeaderProps) {
  const { title, description, action, style, entrance } = settings
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { lensRef, ...header } = useSectionHeader(settings, {
    titleSize: styles.title.fontSize,
    foldedTitleSize: FOLDED_TITLE_SIZE,
    labelSize: LABEL_SIZE,
    labelGap: LABEL_GAP,
    foldedRoom: FOLDED_ROOM,
  })
  const { fieldHeight, isOpen } = header

  function pickLensLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.lens,
      { width: fieldHeight, height: fieldHeight },
      pressed && styles.lensPressed,
      header.isMoving && styles.unseen,
    ]
  }

  return (
    <Entrance pointerEvents="box-none" preset={entrance} style={styles.fill}>
      <View pointerEvents="box-none" style={[styles.header, style]}>
        {header.hasPlate && (
          <View pointerEvents="none" style={styles.plateWindow}>
            <View style={[styles.plate, header.plateStyle]}>
              <View style={[styles.plateEdge, header.plateEdgeStyle]} />
            </View>
          </View>
        )}

        <View
          id={header.rowId}
          onLayout={header.rememberRow}
          pointerEvents="box-none"
          style={[styles.row, { minHeight: fieldHeight + LABEL_ROOM }]}
        >
          <View
            onLayout={header.rememberWords}
            pointerEvents="none"
            style={styles.words}
          >
            <View onLayout={header.rememberTitle} style={styles.titlePlace}>
              <View style={[styles.titleLine, header.titleStyle]}>
                <Text
                  accessibilityRole="header"
                  numberOfLines={1}
                  style={styles.title}
                >
                  {title}
                </Text>

                {header.countWords != null && (
                  <MovingNumber style={styles.count} usualEffect="slide">
                    {header.countWords}
                  </MovingNumber>
                )}
              </View>
            </View>

            {description != null && (
              <Text style={[styles.description, header.quietStyle]}>
                {description}
              </Text>
            )}
          </View>

          {header.hasSearch && (
            <View aria-hidden={isOpen} style={header.toolsStyle}>
              <Pressable
                accessibilityLabel={header.searchWords}
                accessibilityRole="button"
                aria-expanded={isOpen}
                disabled={isOpen}
                hitSlop={TOUCH_MARGIN}
                onPress={header.openSearch}
                ref={lensRef}
                style={pickLensLook}
              >
                <SearchIcon height={LENS_SIZE} width={LENS_SIZE} />
              </Pressable>
            </View>
          )}

          {action != null && (
            <View
              aria-hidden={header.isActionCovered}
              inert={header.isActionCovered}
              onLayout={header.rememberAction}
              style={[header.toolsStyle, header.actionStyle]}
            >
              <HeaderAction
                action={action}
                rowId={header.rowId}
                rowWidth={header.rowWidth}
              />
            </View>
          )}

          {header.isMoving && (
            <View
              pointerEvents="none"
              style={[styles.fieldPlate, header.movingFieldStyle]}
            />
          )}

          {isOpen && header.isMeasured && (
            <SearchFieldBox
              search={header.openSearchField}
              style={styles.field}
              focusedStyle={styles.fieldFocused}
              inputStyle={styles.input}
              rightToLeftStyle={styles.fromTheRight}
              closeStyle={styles.close}
              placeholderColor={design.mutedForeground}
              touchMargin={TOUCH_MARGIN}
              sign={
                <SearchIcon
                  color="mutedForeground"
                  height={LENS_SIZE}
                  width={LENS_SIZE}
                />
              }
              closeSign={
                <CloseIcon color="mutedForeground" height={16} width={16} />
              }
            />
          )}
        </View>

        {header.hasSearch && <Announcement words={header.spokenFound} />}
      </View>
    </Entrance>
  )
}

interface HeaderActionProps {
  action: SectionHeaderAction
  rowId: string
  rowWidth: number
}

// The button of the header. With an icon, a narrow row shows only the icon.
function HeaderAction({ action, rowId, rowWidth }: HeaderActionProps) {
  const { label, icon, onPress = ignorePress } = action

  return (
    <ActionFit
      hasSign={icon != null}
      rowId={rowId}
      rowWidth={rowWidth}
      leastRoomForWords={LEAST_ROOM_FOR_WORDS}
    >
      {function showButton(isSignOnly) {
        if (icon == null) {
          return <Button entrance="none" label={label} onPress={onPress} />
        }

        const drawing = (
          <Icon color="primaryForeground" name={icon} width={16} />
        )

        if (isSignOnly) {
          return (
            <Button
              entrance="none"
              icon={drawing}
              label={label}
              onPress={onPress}
              size="icon"
            />
          )
        }

        return (
          <Button
            entrance="none"
            icon={drawing}
            label={label}
            onPress={onPress}
          />
        )
      }}
    </ActionFit>
  )
}

function ignorePress() {}

const LENS_SIZE = 18
const TOUCH_MARGIN = 4
const LABEL_SIZE = 13
const LABEL_GAP = 4
// Above the field, for the title in its small size.
const LABEL_ROOM = 24
const FOLDED_TITLE_SIZE = 17
const FOLDED_ROOM = 12
const LEAST_ROOM_FOR_WORDS = 380

function createStyles(design: Design) {
  const titleSize = design.titleSize + 4

  const styles = StyleSheet.create({
    fill: {
      width: '100%',
    },
    header: {
      alignSelf: 'stretch',
      width: '100%',
    },
    plateWindow: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    plate: {
      flex: 1,
      backgroundColor: design.background,
    },
    plateEdge: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.border,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    words: {
      // The title crosses in front of the field that opens.
      zIndex: 1,
      flex: 1,
      minWidth: 0,
      gap: 2,
    },
    // Stands still and is measured, while the title in it moves.
    titlePlace: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    titleLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: titleSize,
      fontWeight: '600',
      letterSpacing: -0.4,
      lineHeight: titleSize + 6,
    },
    count: {
      color: design.mutedForeground,
      fontSize: titleSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '400',
      letterSpacing: -0.4,
      lineHeight: titleSize + 6,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    lens: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    lensPressed: {
      backgroundColor: design.secondaryPressed,
    },
    unseen: {
      opacity: 0,
    },
    fieldPlate: {
      position: 'absolute',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    field: {
      position: 'absolute',
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: (design.controlHeight - LENS_SIZE) / 2,
      gap: design.actionGap,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusMedium,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    input: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      padding: 0,
      color: design.foreground,
      // Below 16 an iPhone zooms the page towards the field.
      fontSize: 16,
      outlineWidth: 0,
    },
    fromTheRight: {
      textAlign: 'right',
    },
    close: {
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
