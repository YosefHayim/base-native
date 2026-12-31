import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useScreenSend } from '../../hooks/use-screen-send'
import { Icon } from '../../icons/icon/icon'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { ScreenRow } from '../screen-row'
import type {
  SettingsChoiceRow,
  SettingsRow,
  SettingsSwitchRow,
} from '../settings-rows'

interface SettingsScreenRowProps {
  row: SettingsRow
  // A search opens the choices, so the found one can be pressed at once.
  isSearched: boolean
  failedMessage: string
}

export function SettingsScreenRow({
  row,
  isSearched,
  failedMessage,
}: SettingsScreenRowProps) {
  switch (row.kind) {
    case 'link':
      return (
        <ScreenRow
          line={row.line}
          sign={drawSign(row)}
          title={row.title}
          value={row.value}
          onPress={row.onPress}
        />
      )

    case 'action':
      return (
        <ScreenRow
          hasArrow={false}
          line={row.line}
          sign={drawSign(row)}
          title={row.title}
          onPress={row.onPress}
        />
      )

    case 'switch':
      return <SwitchRow failedMessage={failedMessage} row={row} />

    case 'choice':
      return (
        <ChoiceRow
          failedMessage={failedMessage}
          isSearched={isSearched}
          row={row}
        />
      )

    case 'value':
      return (
        <ScreenRow
          line={row.line}
          sign={drawSign(row)}
          title={row.title}
          value={row.value}
        />
      )

    case 'danger':
      return (
        <ScreenRow
          line={row.line}
          sign={drawSign(row)}
          title={row.title}
          variant="destructive"
          onPress={row.onPress}
        />
      )
  }
}

interface SwitchRowProps {
  row: SettingsSwitchRow
  failedMessage: string
}

function SwitchRow({ row, failedMessage }: SwitchRowProps) {
  const { isSending, problem, send } = useScreenSend(failedMessage)
  const [askedIsOn, setAskedIsOn] = useState(row.checked)

  // The switch moves at once. If the app says no, it moves back by itself.
  let isShownOn = row.checked

  if (isSending) {
    isShownOn = askedIsOn
  }

  function turnSwitch() {
    const nextIsOn = row.checked == false

    setAskedIsOn(nextIsOn)
    send(function askApp() {
      return row.onChange(nextIsOn)
    })
  }

  return (
    <View>
      <ScreenRow
        checked={isShownOn}
        line={row.line}
        sign={drawSign(row)}
        title={row.title}
        onPress={turnSwitch}
      />
      <RowProblem hasIcon={row.icon != null} message={problem?.message} />
    </View>
  )
}

interface ChoiceRowProps {
  row: SettingsChoiceRow
  isSearched: boolean
  failedMessage: string
}

function ChoiceRow({ row, isSearched, failedMessage }: ChoiceRowProps) {
  const styles = useStyles(createStyles)
  const { isSending, problem, send } = useScreenSend(failedMessage)
  const [askedChoiceId, setAskedChoiceId] = useState(row.chosenId)
  // Null until the person opens or closes it.
  const [isOpen, setIsOpen] = useState<boolean | null>(null)
  const areChoicesShown = isOpen ?? isSearched

  let shownChoiceId = row.chosenId

  if (isSending) {
    shownChoiceId = askedChoiceId
  }

  const chosen = row.choices.find(function isChosen(choice) {
    return choice.id == shownChoiceId
  })

  function toggleChoices() {
    setIsOpen(areChoicesShown == false)
  }

  function choose(choiceId: string) {
    setAskedChoiceId(choiceId)
    send(function askApp() {
      return row.onChoose(choiceId)
    })
  }

  return (
    <View>
      <ScreenRow
        line={row.line}
        open={areChoicesShown}
        sign={drawSign(row)}
        title={row.title}
        value={chosen?.label}
        onPress={toggleChoices}
      />

      {areChoicesShown && (
        <Entrance preset="fade">
          <View
            accessibilityLabel={row.title}
            accessibilityRole="radiogroup"
            style={row.icon != null && styles.besideTheIcon}
          >
            {row.choices.map(function drawChoice(choice) {
              return (
                <ScreenRow
                  key={choice.id}
                  line={choice.line}
                  selected={choice.id == shownChoiceId}
                  title={choice.label}
                  onPress={function chooseThis() {
                    choose(choice.id)
                  }}
                />
              )
            })}
          </View>
        </Entrance>
      )}

      <RowProblem hasIcon={row.icon != null} message={problem?.message} />
    </View>
  )
}

function drawSign(row: SettingsRow) {
  if (row.icon == null) {
    return null
  }

  let color: 'foreground' | 'destructiveInk' = 'foreground'

  if (row.kind == 'danger') {
    color = 'destructiveInk'
  }

  return <Icon color={color} height={22} name={row.icon} width={22} />
}

interface RowProblemProps {
  message: string | undefined
  hasIcon: boolean
}

function RowProblem({ message, hasIcon }: RowProblemProps) {
  const styles = useStyles(createStyles)

  return (
    <View
      accessibilityLiveRegion="polite"
      style={hasIcon && styles.besideTheIcon}
    >
      {message != null && <Text style={styles.problem}>{message}</Text>}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    besideTheIcon: {
      marginStart: 38,
    },
    problem: {
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 19,
    },
  })

  return styles
}

prepareStyles(createStyles)
