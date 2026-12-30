import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { EditableText } from 'touchmade/editable-text'

import copy from '@/copy/editable-text.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const SAVING_MILLISECONDS = 900

export function EditableTextShowcase() {
  return (
    <ShowcaseSheet>
      <View>
        <Text style={styles.caption}>{copy.budgetTitle}</Text>
        <EditableText
          defaultValue={copy.titleText}
          entrance="none"
          label={copy.titleLabel}
          required={true}
          textStyle={styles.title}
          onSave={saveSlowly}
        />
      </View>

      <View>
        <Text style={styles.caption}>{copy.clientLabel}</Text>
        <EditableText
          defaultValue={copy.clientText}
          entrance="none"
          label={copy.clientLabel}
          required={true}
          onSave={saveSlowly}
        />
      </View>

      <View>
        <Text style={styles.caption}>{copy.noteLabel}</Text>
        <EditableText
          defaultValue={copy.noteText}
          entrance="none"
          label={copy.noteLabel}
          multiline={true}
          placeholder={copy.placeholder}
          textStyle={styles.note}
          onSave={saveSlowly}
        />
      </View>
    </ShowcaseSheet>
  )
}

// Stands in for a server.
function saveSlowly() {
  return new Promise(function answerLater(resolve) {
    setTimeout(resolve, SAVING_MILLISECONDS)
  })
}

const styles = StyleSheet.create({
  caption: {
    marginBottom: 5,
    color: design.mutedForeground,
    fontSize: 13,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  note: {
    fontSize: 15,
    lineHeight: 22,
  },
})
