import { CheckMark } from 'base-native/check-mark'
import { Checkbox } from 'base-native/checkbox'
import { design } from 'base-native/design'
import { Label } from 'base-native/label'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/label.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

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

      <Text style={looks.progress}>{progress}</Text>
    </ShowcaseSheet>
  )
}

function PackingRow({ name, isPacked, onPack }: PackingRowProps) {
  return (
    <View style={looks.row}>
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

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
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
