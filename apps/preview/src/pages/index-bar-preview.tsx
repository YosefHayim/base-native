import { IndexBar, type IndexBarGroup } from 'base-native/index-bar'
import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import copy from '@/copy/index-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const sampleGroups = [
  { letter: copy.letterA, names: [copy.amber, copy.ash] },
  { letter: copy.letterB, names: [copy.blair, copy.blake] },
  { letter: copy.letterC, names: [copy.casey, copy.cleo] },
  { letter: copy.letterD, names: [copy.drew, copy.devon] },
] satisfies readonly IndexBarGroup[]

export function IndexBarPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.groupsNote} title={copy.groupsTitle}>
        <SampleCase api={copy.leadingApi} name={copy.leadingName} span="half">
          <IndexBar entrance="none" groups={sampleGroups} style={looks.bar} />
        </SampleCase>

        <SampleCase api={copy.movedApi} name={copy.movedName} span="half">
          <IndexBar
            entrance="none"
            groups={sampleGroups}
            markedLetter={copy.letterC}
            style={looks.bar}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  bar: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
