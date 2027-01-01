import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'
import { Text } from 'touchmade/text'

import copy from '@/copy/my-place.json'

import { writeDistance, writePlace } from './geography'
import { myPlace, type PlaceSearch, useMyPlace } from './my-place'
import { isRoughPlace, type RememberedPlace } from './remembered-place'

interface UseMyLocationProps {
  // What the page does with the place, such as "Shows how far away it is."
  reason: string
}

// One button and two lines in every state, so nothing below it ever moves.
export function UseMyLocation({ reason }: UseMyLocationProps) {
  const { search, place } = useMyPlace()

  if (place != null) {
    return (
      <PlaceControl
        iconName="close"
        label={copy.forget}
        line={`${writeFoundPlace(place)}\n${copy.why}`}
        onPress={myPlace.forget}
      />
    )
  }

  if (search == 'not-asked') {
    return (
      <PlaceControl
        iconName="place"
        label={copy.use}
        line={`${reason}\n${copy.why}`}
        onPress={myPlace.ask}
      />
    )
  }

  if (search == 'asking') {
    return (
      <PlaceControl
        iconName="place"
        label={copy.use}
        status="loading"
        line={copy.askingLine}
        onPress={myPlace.ask}
      />
    )
  }

  return (
    <PlaceControl
      iconName="refresh"
      label={copy.tryAgain}
      line={explainNoPlace(search)}
      onPress={myPlace.ask}
    />
  )
}

interface PlaceControlProps {
  iconName: IconName
  label: string
  line: string
  status?: ButtonStatus
  onPress: () => void
}

function PlaceControl({
  iconName,
  label,
  line,
  status = 'idle',
  onPress,
}: PlaceControlProps) {
  return (
    <View style={styles.control} testID="use-my-location">
      <StatusButton
        entrance="none"
        icon={<Icon height={18} name={iconName} width={18} />}
        label={label}
        words={{ loading: copy.asking }}
        onPress={onPress}
        status={status}
        variant="outline"
      />
      <Text accessibilityLiveRegion="polite" style={styles.line}>
        {line}
      </Text>
    </View>
  )
}

function writeFoundPlace(place: RememberedPlace): string {
  const distance = writeDistance(place.withinMeters)

  if (isRoughPlace(place)) {
    return `${copy.roughly} ${writePlace(place)}, ${copy.within} ${distance}.`
  }

  return `${copy.near} ${writePlace(place)}, ${copy.within} ${distance}.`
}

function explainNoPlace(search: PlaceSearch): string {
  switch (search) {
    case 'refused':
      return copy.refusedLine

    case 'not-found':
      return copy.notFoundLine

    case 'not-supported':
      return copy.notSupportedLine

    default:
      return copy.noAnswerLine
  }
}

const LINE_HEIGHT = 18

const styles = StyleSheet.create({
  control: {
    gap: 8,
  },
  line: {
    minHeight: LINE_HEIGHT * 2,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: LINE_HEIGHT,
  },
})
