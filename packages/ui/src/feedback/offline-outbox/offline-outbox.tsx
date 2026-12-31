import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { BeadFace, OutboxLine } from './offline-outbox-line'
import {
  type OfflineOutboxProps,
  OutboxBeadSlot,
  OutboxFold,
  OutboxHeadline,
  OutboxList,
  OutboxPress,
  OutboxRow,
  useOutbox,
} from './offline-outbox-parts'

export type { OutboxItem, OutboxState } from './offline-outbox-state'

export function OfflineOutbox(settings: OfflineOutboxProps) {
  const { items, online, layout = 'list', style } = settings
  const styles = useStyles(createStyles)
  const outbox = useOutbox(settings)

  const headline = (
    <View style={styles.heading}>
      <OutboxHeadline style={styles.headline}>{outbox.headline}</OutboxHeadline>
      {outbox.detail != '' && (
        <Text style={styles.detail}>{outbox.detail}</Text>
      )}
    </View>
  )

  if (layout == 'bar') {
    return (
      <View style={[styles.frame, styles.bar, style]}>
        <View style={styles.barLine}>
          <OutboxLine items={items} online={online} />
        </View>
        {headline}
        {outbox.canRetryAll && (
          <Action
            label={outbox.tryAgainLabel}
            onPress={outbox.retryAllFailed}
          />
        )}
      </View>
    )
  }

  return (
    <View style={[styles.frame, styles.list, style]}>
      {headline}
      <OutboxLine items={items} online={online} />

      <OutboxFold folded={outbox.isDone}>
        <OutboxList style={styles.rows}>
          {outbox.rows.map(function drawRow(row) {
            return (
              <OutboxRow key={row.id} style={styles.row}>
                <OutboxBeadSlot
                  spokenLabel={row.stateWords}
                  style={styles.rowBead}
                >
                  <BeadFace state={row.state} />
                </OutboxBeadSlot>

                <View style={styles.rowWords}>
                  <Text style={styles.title}>{row.title}</Text>
                  <View style={styles.secondLine}>
                    {row.state == 'failed' && (
                      <Text style={[styles.state, styles.failed]}>
                        {row.stateWords}
                      </Text>
                    )}

                    {row.canRetry && (
                      <Action
                        label={outbox.tryAgainLabel}
                        spokenLabel={row.spokenRetry}
                        onPress={row.retry}
                      />
                    )}

                    {row.description != null && row.state != 'failed' && (
                      <Text style={styles.description}>{row.description}</Text>
                    )}

                    {row.description == null && row.state != 'failed' && (
                      <Text style={styles.description}>{row.stateWords}</Text>
                    )}
                  </View>
                </View>

                {outbox.hasRemove && (
                  <View style={styles.removeSlot}>
                    {row.canRemove && (
                      <RemoveCross
                        spokenLabel={row.spokenRemove}
                        onPress={row.remove}
                      />
                    )}
                  </View>
                )}
              </OutboxRow>
            )
          })}
        </OutboxList>
      </OutboxFold>
    </View>
  )
}

interface ActionProps {
  label: string
  spokenLabel?: string
  onPress: () => void
}

// The press area is 44 high, the pill inside it stays as low as a text line.
function Action({ label, spokenLabel = label, onPress }: ActionProps) {
  const styles = useStyles(createStyles)

  return (
    <OutboxPress
      spokenLabel={spokenLabel}
      onPress={onPress}
      style={styles.actionArea}
    >
      <View style={styles.action}>
        <Text style={styles.actionWords}>{label}</Text>
      </View>
    </OutboxPress>
  )
}

interface RemoveCrossProps {
  spokenLabel: string
  onPress: () => void
}

function RemoveCross({ spokenLabel, onPress }: RemoveCrossProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <OutboxPress
      spokenLabel={spokenLabel}
      onPress={onPress}
      style={styles.removeSlot}
    >
      <Svg height={12} viewBox="0 0 12 12" width={12}>
        <Path
          d="M2 2 L10 10 M10 2 L2 10"
          stroke={design.mutedForeground}
          strokeLinecap="round"
          strokeWidth={1.5}
        />
      </Svg>
    </OutboxPress>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    list: {
      padding: design.dialogPadding,
      gap: 8,
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 52,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    barLine: {
      width: 128,
      marginHorizontal: 6,
    },
    heading: {
      flexGrow: 1,
      flexShrink: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      columnGap: 8,
    },
    headline: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    rows: {
      paddingTop: 4,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 60,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    rowBead: {
      width: 16,
    },
    rowWords: {
      flex: 1,
      gap: 2,
      paddingVertical: 8,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    secondLine: {
      minHeight: 22,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    description: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
    },
    state: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
    },
    failed: {
      color: design.destructiveInk,
    },
    actionArea: {
      height: 44,
      justifyContent: 'center',
    },
    action: {
      height: 24,
      justifyContent: 'center',
      paddingHorizontal: 10,
      borderRadius: design.radiusLarge,
      backgroundColor: design.primary,
    },
    actionWords: {
      color: design.primaryForeground,
      fontSize: 12,
      fontWeight: '600',
    },
    removeSlot: {
      width: 44,
      height: 44,
      marginEnd: -12,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
