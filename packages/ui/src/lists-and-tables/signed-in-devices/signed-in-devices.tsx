import { StyleSheet, View } from 'react-native'

import { Button } from '../../buttons/button/button'
import { StatusButton } from '../../buttons/status-button/status-button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { CheckMark } from '../../icons/check-mark'
import { Icon } from '../../icons/icon/icon'
import { Badge } from '../../words-and-labels/badge'
import { Text } from '../../words-and-labels/text/text'
import {
  AllOthersSheet,
  type AllOthersSignOut,
  type DeviceEntry,
  DeviceItem,
  DeviceItems,
  type DeviceList,
  DeviceSheet,
  LoadingBox,
  SignedInDevicesFrame,
  type SignedInDevicesProps,
} from './parts'
import type { SignedInDevicesWords } from './words'

export type { SignedInDevice } from './rules'

export function SignedInDevices({
  onRetry,
  style,
  ...settings
}: SignedInDevicesProps) {
  const styles = useStyles(createStyles)

  function showProblem(words: SignedInDevicesWords) {
    return (
      <View style={[styles.card, styles.problem]}>
        <Text style={styles.problemWords}>{words.failed}</Text>
        {onRetry != null && (
          <Button
            entrance="none"
            label={words.tryAgain}
            size="sm"
            variant="outline"
            onPress={onRetry}
          />
        )}
      </View>
    )
  }

  return (
    <SignedInDevicesFrame
      {...settings}
      listStyle={styles.parts}
      renderList={showList}
      renderLoading={showLoading}
      renderProblem={showProblem}
      style={[styles.whole, style]}
      titleStyle={styles.title}
    />
  )
}

function showLoading(words: SignedInDevicesWords) {
  return <LoadingDevices label={words.loading} />
}

function showList(list: DeviceList) {
  return <ReadyDevices list={list} />
}

function ReadyDevices({ list }: { list: DeviceList }) {
  const styles = useStyles(createStyles)
  const { words, thisDevice, otherDevices, allOthers } = list

  return (
    <>
      {list.isEasyToMistake && (
        <Text style={styles.quietLine}>{words.thisDeviceUnknown}</Text>
      )}

      <View style={styles.card}>
        {list.isEmpty && <Text style={styles.note}>{words.empty}</Text>}

        {list.isEmpty == false && (
          <DeviceItems>
            {thisDevice != null && (
              <DeviceItem>
                <DeviceRow
                  entry={thisDevice}
                  isThisDevice={true}
                  words={words}
                />
              </DeviceItem>
            )}

            {otherDevices.map(function showDevice(entry, place) {
              const isRuled = place > 0 || thisDevice != null

              return (
                <DeviceItem
                  key={entry.device.id}
                  style={isRuled && styles.ruled}
                >
                  <DeviceSheet isAsking={entry.isAsking}>
                    {entry.isAsking && (
                      <SignOutQuestion
                        question={entry.question}
                        words={words}
                        onCancel={entry.takeBack}
                        onSignOut={entry.signOut}
                      />
                    )}
                    {entry.isAsking == false && (
                      <DeviceRow
                        entry={entry}
                        isThisDevice={false}
                        words={words}
                      />
                    )}
                  </DeviceSheet>

                  {entry.hasFailed && (
                    <Text style={styles.failed}>{words.notSignedOut}</Text>
                  )}
                </DeviceItem>
              )
            })}

            {otherDevices.length == 0 && (
              <Text style={[styles.note, styles.ruled]}>{words.noOthers}</Text>
            )}
          </DeviceItems>
        )}
      </View>

      {allOthers != null && (
        <SignOutAllOthers allOthers={allOthers} words={words} />
      )}

      {list.hasFailedForAll && (
        <Text style={styles.failedAll}>{words.othersNotSignedOut}</Text>
      )}

      {list.hasPlaceNote && (
        <Text style={styles.quietLine}>{words.placeNote}</Text>
      )}
    </>
  )
}

interface DeviceRowProps {
  entry: DeviceEntry
  isThisDevice: boolean
  words: SignedInDevicesWords
}

function DeviceRow({ entry, isThisDevice, words }: DeviceRowProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { device, appAndPlace, lastActive, isGone, askToSignOut } = entry
  const { name, icon = 'globe' } = device

  return (
    <View style={styles.row}>
      <View aria-hidden={true} style={[styles.picture, isGone && styles.quiet]}>
        <Icon
          color={design.foreground}
          height={ICON_SIDE}
          name={icon}
          width={ICON_SIDE}
        />
      </View>

      <View style={styles.words}>
        <View style={styles.nameLine}>
          <Text style={[styles.name, isGone && styles.goneName]}>{name}</Text>
          {isThisDevice && (
            <Badge entrance="none" variant="secondary">
              {words.thisDevice}
            </Badge>
          )}
        </View>
        <Text style={styles.line}>{appAndPlace}</Text>
        {lastActive != null && <Text style={styles.line}>{lastActive}</Text>}
      </View>

      {isGone && (
        <View style={styles.gone}>
          <CheckMark color={design.mutedForeground} />
          <Text style={styles.line}>{words.signedOut}</Text>
        </View>
      )}

      {isGone == false && askToSignOut != null && (
        <StatusButton
          entrance="none"
          label={words.signOut}
          size="sm"
          status={entry.buttonStatus}
          variant="outline"
          onPress={askToSignOut}
        />
      )}
    </View>
  )
}

interface SignOutQuestionProps {
  question: string
  words: SignedInDevicesWords
  onCancel: () => void
  onSignOut: () => void
}

// Nobody can take a sign-out back, so it asks first. The safe answer comes
// first, where the focus of the keys lands.
function SignOutQuestion({
  question,
  words,
  onCancel,
  onSignOut,
}: SignOutQuestionProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.question}>
      <View style={styles.questionWords}>
        <Text style={styles.name}>{question}</Text>
        <Text style={styles.line}>{words.warning}</Text>
      </View>

      <View style={styles.answers}>
        <Button
          entrance="none"
          label={words.cancel}
          size="sm"
          variant="outline"
          onPress={onCancel}
        />
        <Button
          entrance="none"
          label={words.signOut}
          size="sm"
          variant="destructive"
          onPress={onSignOut}
        />
      </View>
    </View>
  )
}

interface SignOutAllOthersProps {
  allOthers: AllOthersSignOut
  words: SignedInDevicesWords
}

function SignOutAllOthers({ allOthers, words }: SignOutAllOthersProps) {
  const styles = useStyles(createStyles)
  const { isAsking, isLeaving } = allOthers
  let buttonStatus: 'idle' | 'loading' = 'idle'

  if (isLeaving) {
    buttonStatus = 'loading'
  }

  return (
    <AllOthersSheet isAsking={isAsking}>
      {isAsking && (
        <View style={styles.card}>
          <SignOutQuestion
            question={allOthers.question}
            words={words}
            onCancel={allOthers.takeBack}
            onSignOut={allOthers.signOut}
          />
        </View>
      )}
      {isAsking == false && (
        <StatusButton
          disabled={allOthers.isBlocked}
          entrance="none"
          label={words.signOutOthers}
          status={buttonStatus}
          variant="outline"
          onPress={allOthers.ask}
        />
      )}
    </AllOthersSheet>
  )
}

function LoadingDevices({ label }: { label: string }) {
  const styles = useStyles(createStyles)

  return (
    <LoadingBox label={label} style={styles.card}>
      {LOADING_NAME_WIDTHS.map(function showRow(nameWidth, place) {
        return (
          <View
            key={nameWidth}
            style={[styles.loadingRow, place > 0 && styles.ruled]}
          >
            <Skeleton entrance="none" style={styles.loadingPicture} />
            <View style={styles.loadingWords}>
              <Skeleton
                entrance="none"
                style={[styles.loadingLine, { width: nameWidth }]}
              />
              <Skeleton
                entrance="none"
                style={[styles.loadingLine, styles.loadingPlace]}
              />
            </View>
          </View>
        )
      })}
    </LoadingBox>
  )
}

const LOADING_NAME_WIDTHS = [132, 96, 148] as const
const PICTURE_SIDE = 40
const ICON_SIDE = 20
const ROW_PADDING = 12
const ROW_GAP = 12

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    title: {
      paddingBottom: 10,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    parts: {
      gap: 12,
    },
    card: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    ruled: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    note: {
      paddingHorizontal: 12,
      paddingVertical: 18,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    quietLine: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: ROW_GAP,
      padding: ROW_PADDING,
    },
    picture: {
      width: PICTURE_SIDE,
      height: PICTURE_SIDE,
      alignSelf: 'flex-start',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    quiet: {
      opacity: design.disabledOpacity,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    nameLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 8,
      rowGap: 2,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: Math.round(design.labelSize * 1.4),
    },
    goneName: {
      color: design.mutedForeground,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    gone: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    question: {
      gap: ROW_GAP,
      padding: ROW_PADDING,
    },
    questionWords: {
      gap: 1,
    },
    answers: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    // Under the first letter of the name.
    failed: {
      paddingStart: 64,
      paddingEnd: 12,
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    failedAll: {
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    problem: {
      alignItems: 'flex-start',
      gap: 12,
      padding: 16,
    },
    problemWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
    },
    loadingPicture: {
      width: 40,
      height: 40,
      borderRadius: design.radiusLarge,
    },
    loadingWords: {
      gap: 8,
    },
    loadingLine: {
      height: 12,
    },
    loadingPlace: {
      width: 172,
    },
  })

  return styles
}

prepareStyles(createStyles)
