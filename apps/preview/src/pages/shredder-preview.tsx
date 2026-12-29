import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { Shredder } from 'touchmade/shredder'

import copy from '@/copy/shredder.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { Letter, Note } from '@/pages/shredder-paper'

export function ShredderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.papersNote} title={copy.papersTitle}>
        <SampleCase api={copy.letterApi} name={copy.letterName} span="half">
          <Shredder label={copy.showcase.paperTitle} style={looks.shredder}>
            <Letter />
          </Shredder>
        </SampleCase>

        <SampleCase api={copy.noteApi} name={copy.noteName} span="half">
          <Shredder
            hint={copy.noteHint}
            label={copy.noteLabel}
            style={looks.shredder}
          >
            <Note text={copy.noteText} title={copy.noteTitle} />
          </Shredder>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.shreddedApi} name={copy.shreddedName} span="half">
          <Shredder
            defaultShredded
            label={copy.sample.title}
            style={looks.shredder}
          >
            <Note text={copy.sample.text} title={copy.sample.title} />
          </Shredder>
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <Shredder disabled label={copy.sample.title} style={looks.shredder}>
            <Note text={copy.sample.text} title={copy.sample.title} />
          </Shredder>
        </SampleCase>

        <SampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={looks.shredder}>
            <DirectionProvider direction="rtl" entrance="none">
              <Shredder
                hint={copy.rtlHint}
                label={copy.rtlLabel}
                shredLabel={copy.rtlShred}
                shreddedLabel={copy.rtlShredded}
                takeOutLabel={copy.rtlTakeOut}
              >
                <Note text={copy.rtlText} title={copy.rtlTitle} />
              </Shredder>
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  shredder: {
    width: '100%',
    maxWidth: 300,
    alignSelf: 'center',
  },
})
