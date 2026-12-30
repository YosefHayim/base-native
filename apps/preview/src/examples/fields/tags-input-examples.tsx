import { StyleSheet, View } from 'react-native'
import { TagsInput } from 'touchmade/tags-input'

import copy from '@/copy/tags-input.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TagsInputExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.usesNote} title={copy.usesTitle}>
        <ExampleCase api={copy.guestsApi} name={copy.guestsName} span="half">
          <TagsInput
            defaultValue={copy.guests}
            entrance="none"
            label={copy.guestsLabel}
          />
        </ExampleCase>

        <ExampleCase api={copy.limitApi} name={copy.limitName} span="half">
          <TagsInput
            defaultValue={copy.limitTags}
            entrance="none"
            label={copy.limitLabel}
            words={{ listIsFull: copy.limitWords }}
            maxTags={3}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <TagsInput
            entrance="none"
            invalid={true}
            label={copy.invalidLabel}
            placeholder={copy.invalidPlaceholder}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <TagsInput
            defaultValue={copy.disabledTags}
            disabled={true}
            entrance="none"
            label={copy.disabledLabel}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.languageNote} title={copy.languageTitle}>
        <ExampleCase
          api={copy.languageApi}
          name={copy.languageName}
          span="half"
        >
          <View dir="rtl" style={styles.fullWidth}>
            <TagsInput
              defaultValue={copy.languageTags}
              words={{
                alreadyOnList: describeDoubleInHebrew,
                removeTag: describeRemovalInHebrew,
              }}
              entrance="none"
              label={copy.languageLabel}
              placeholder={copy.languagePlaceholder}
            />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function describeDoubleInHebrew(tag: string): string {
  return `${copy.languageDouble} ${tag}`
}

function describeRemovalInHebrew(tag: string): string {
  return `${copy.languageRemove} ${tag}`
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
})
