import { StyleSheet, View } from 'react-native'
import { LanguagePicker } from 'touchmade/language-picker'

const languages = ['ja', 'he', 'fr']

export function LanguagePickerCardPicture() {
  return (
    <View style={looks.frame}>
      <LanguagePicker languages={languages} phoneLanguage="en" value="ja" />
    </View>
  )
}

const looks = StyleSheet.create({
  frame: {
    width: 230,
    alignSelf: 'center',
  },
})
