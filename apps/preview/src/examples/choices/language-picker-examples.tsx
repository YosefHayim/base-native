import { StyleSheet, View } from 'react-native'
import { DesignProvider } from 'touchmade/design-provider'
import { createLanguage } from 'touchmade/language'
import { LanguagePicker } from 'touchmade/language-picker'

import copy from '@/copy/language-picker.json'
import { CodeBox } from '@/docs/component-page/code-box'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const spanish = createLanguage({
  locale: 'es',
  words: { languagePicker: copy.spanishWords },
})

export function LanguagePickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.listApi} name={copy.listName} span="half">
          <View style={styles.list}>
            <LanguagePicker
              defaultValue="de"
              languages={copy.fewLanguages}
              phoneLanguage={copy.phoneLanguage}
            />
          </View>
        </ExampleCase>

        <ExampleCase
          api={copy.translatedApi}
          name={copy.translatedName}
          span="half"
        >
          <View style={styles.list}>
            <DesignProvider language={spanish}>
              <LanguagePicker
                defaultValue="es"
                languages={copy.spanishLanguages}
                phoneLanguage={copy.spanishPhone}
              />
            </DesignProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.phoneNote} title={copy.phoneTitle}>
        <View style={styles.code}>
          <CodeBox sample={copy.phoneSample} />
        </View>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    maxWidth: 320,
    paddingHorizontal: 12,
  },
  code: {
    width: '100%',
    padding: 6,
  },
})
