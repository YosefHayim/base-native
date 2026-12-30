import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CheckMark } from 'touchmade/check-mark'
import { Checkbox } from 'touchmade/checkbox'
import { design } from 'touchmade/design'
import { Label } from 'touchmade/label'

import copy from '@/copy/label.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface PackingRowProps {
  name: string
  isPacked: boolean
  onPack: (isPacked: boolean) => void
}

export function LabelShowcase() {
  const [hasPassport, setHasPassport] = useState(true)
  const [hasBoardingPass, setHasBoardingPass] = useState(false)
  const [hasPowerBank, setHasPowerBank] = useState(false)
  const packedChecks = [hasPassport, hasBoardingPass, hasPowerBank]

  const unpackedChecks = packedChecks.filter(function isUnpacked(isPacked) {
    return isPacked == false
  })

  function readProgress() {
    if (unpackedChecks.length == 0) {
      return copy.showcaseReady
    }

    return `${unpackedChecks.length} ${copy.showcaseLeft}`
  }

  const progress = readProgress()

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <PackingRow
        isPacked={hasPassport}
        name={copy.showcasePassport}
        onPack={setHasPassport}
      />
      <PackingRow
        isPacked={hasBoardingPass}
        name={copy.showcasePass}
        onPack={setHasBoardingPass}
      />
      <PackingRow
        isPacked={hasPowerBank}
        name={copy.showcaseCharger}
        onPack={setHasPowerBank}
      />

      <Text style={styles.progress}>{progress}</Text>
    </ShowcaseSheet>
  )
}

function PackingRow({ name, isPacked, onPack }: PackingRowProps) {
  return (
    <View style={styles.row}>
      <Checkbox
        checked={isPacked}
        entrance="none"
        label={name}
        onCheckedChange={onPack}
      >
        <CheckMark color={design.primaryForeground} />
      </Checkbox>
      <Label entrance="none">{name}</Label>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progress: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
