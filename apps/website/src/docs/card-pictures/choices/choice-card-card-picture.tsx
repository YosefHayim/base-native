import { StyleSheet } from 'react-native'
import { ChoiceCardGroup } from 'touchmade/choice-card'

import copy from '@/copy/choice-card.json'

const sampleChoices = [
  { id: 'light', title: copy.plans[0]?.title ?? '', detail: '€9' },
  { id: 'everyday', title: copy.plans[1]?.title ?? '', detail: '€15' },
]

export function ChoiceCardCardPicture() {
  return (
    <ChoiceCardGroup
      choices={sampleChoices}
      defaultValue="everyday"
      label={copy.planLabel}
      style={styles.group}
    />
  )
}

const styles = StyleSheet.create({
  group: {
    width: 200,
  },
})
