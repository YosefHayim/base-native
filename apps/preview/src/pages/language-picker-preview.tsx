import { StyleSheet, View } from 'react-native'
import { DesignProvider } from 'touchmade/design-provider'
import { createLanguage } from 'touchmade/language'
import { LanguagePicker } from 'touchmade/language-picker'

import copy from '@/copy/language-picker.json'
import { CodeBox } from '@/docs/code-box'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const spanish = createLanguage({
  locale: 'es',
  words: { languagePicker: copy.spanishWords },
})

export function LanguagePickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.listApi} name={copy.listName} span="half">
          <View style={looks.list}>
            <LanguagePicker
              defaultValue="de"
              languages={copy.fewLanguages}
              phoneLanguage={copy.phoneLanguage}
            />
          </View>
        </SampleCase>

        <SampleCase
          api={copy.translatedApi}
          name={copy.translatedName}
          span="half"
        >
          <View style={looks.list}>
            <DesignProvider language={spanish}>
              <LanguagePicker
                defaultValue="es"
                languages={copy.spanishLanguages}
                phoneLanguage={copy.spanishPhone}
              />
            </DesignProvider>
          </View>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.phoneNote} title={copy.phoneTitle}>
        <View style={looks.code}>
          <CodeBox sample={copy.phoneSample} />
        </View>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
