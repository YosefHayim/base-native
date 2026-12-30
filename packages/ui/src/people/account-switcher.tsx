import { StyleSheet, View } from 'react-native'

import { UnreadCount } from '../buttons/unread-count'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Spinner } from '../feedback/spinner'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { PlusIcon } from '../icons/single/plus-glyph'
import { describePanelLooks } from '../overlays/panel-looks'
import { Text } from '../words-and-labels/text'
import {
  AccountButton,
  AccountPanel,
  AccountRows,
  AccountSwitcherBox,
  type AccountSwitcherProps,
  AddAccountRow,
} from './account-switcher-parts'
import { AccountPicture } from './account-switcher-picture'

export type { SwitcherAccount } from './account-switcher-rules'

export function AccountSwitcher({ style, ...settings }: AccountSwitcherProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const panelLooks = useStyles(describePanelLooks)

  const pictureLooks = {
    workspace: styles.workspace,
    workspacePhoto: styles.workspacePhoto,
    workspaceLetters: styles.workspaceLetters,
  }
  const rowLooks = {
    ...pictureLooks,
    row: styles.row,
    words: styles.words,
    name: styles.name,
    line: styles.line,
    problem: styles.problem,
    signIn: styles.signIn,
    failed: styles.failed,
  }

  const plus = (
    <View style={styles.addPicture}>
      <PlusIcon color={design.mutedForeground} width={16} />
    </View>
  )

  return (
    <AccountSwitcherBox {...settings} style={[styles.outside, style]}>
      <AccountButton
        style={styles.button}
        withoutPictureStyle={styles.withoutPicture}
        pressedStyle={styles.pressedButton}
        disabledStyle={styles.disabled}
      >
        {function showButton(shown) {
          return (
            <>
              {shown.current != null && (
                <AccountPicture account={shown.current} looks={pictureLooks} />
              )}
              {shown.canAddFirst && plus}

              <View style={styles.words}>
                <Text numberOfLines={1} style={styles.name}>
                  {shown.name}
                </Text>
                {shown.line != null && (
                  <Text
                    numberOfLines={2}
                    style={[
                      styles.line,
                      shown.line.isProblem && styles.problem,
                    ]}
                  >
                    {shown.line.text}
                  </Text>
                )}
              </View>

              <UnreadCount count={shown.unreadElsewhere} />
              {shown.isOpening && <Spinner entrance="none" size="sm" />}
              {shown.canPress &&
                shown.isOpening == false &&
                shown.isEmpty == false && (
                  <ChevronDownIcon color={design.mutedForeground} width={16} />
                )}
            </>
          )
        }}
      </AccountButton>

      <AccountPanel
        style={panelLooks.rows}
        leastWidth={LEAST_PANEL_WIDTH}
        mostWidth={MOST_PANEL_WIDTH}
      >
        <AccountRows looks={rowLooks} />
        <AddAccountRow
          style={styles.add}
          separatorStyle={panelLooks.separator}
          showWords={function writeAdd(words) {
            return <Text style={styles.name}>{words}</Text>
          }}
        >
          {plus}
        </AddAccountRow>
      </AccountPanel>
    </AccountSwitcherBox>
  )
}

const LEAST_PANEL_WIDTH = 260
const MOST_PANEL_WIDTH = 420

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    button: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingStart: 8,
      paddingEnd: 12,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    withoutPicture: {
      paddingStart: 14,
    },
    pressedButton: {
      backgroundColor: design.accent,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },

    // The words of the button and of each row.
    words: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: Math.round(design.labelSize * 1.4),
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    problem: {
      color: design.destructiveInk,
    },

    // The rows of the list.
    row: {
      minHeight: 56,
      gap: 12,
      paddingStart: 8,
      paddingEnd: 12,
      paddingVertical: 8,
    },
    signIn: {
      color: design.primaryInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    // Under the first letter of the name.
    failed: {
      paddingStart: 8 + design.controlHeightLarge + 12,
      paddingEnd: 12,
      paddingBottom: 8,
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    add: {
      minHeight: 56,
      gap: 12,
      paddingStart: 8,
      paddingEnd: 12,
    },
    addPicture: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
    },

    // A workspace without a drawn person.
    workspace: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    workspacePhoto: {
      borderRadius: design.radiusLarge,
    },
    workspaceLetters: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
