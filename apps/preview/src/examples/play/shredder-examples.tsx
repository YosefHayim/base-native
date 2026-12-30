import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { Shredder } from 'touchmade/shredder'

import copy from '@/copy/shredder.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { Letter, Note } from '@/examples/play/shredder-paper'

export function ShredderExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.papersNote} title={copy.papersTitle}>
        <ExampleCase api={copy.letterApi} name={copy.letterName} span="half">
          <Shredder label={copy.showcase.paperTitle} style={styles.shredder}>
            <Letter />
          </Shredder>
        </ExampleCase>

        <ExampleCase api={copy.noteApi} name={copy.noteName} span="half">
          <Shredder
            hint={copy.noteHint}
            label={copy.noteLabel}
            style={styles.shredder}
          >
            <Note text={copy.noteText} title={copy.noteTitle} />
          </Shredder>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase
          api={copy.shreddedApi}
          name={copy.shreddedName}
          span="half"
        >
          <Shredder
            defaultShredded
            label={copy.sample.title}
            style={styles.shredder}
          >
            <Note text={copy.sample.text} title={copy.sample.title} />
          </Shredder>
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <Shredder disabled label={copy.sample.title} style={styles.shredder}>
            <Note text={copy.sample.text} title={copy.sample.title} />
          </Shredder>
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={styles.shredder}>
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
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  shredder: {
    width: '100%',
    maxWidth: 300,
    alignSelf: 'center',
  },
})
