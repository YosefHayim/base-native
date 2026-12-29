import { StyleSheet, View } from 'react-native'
import { TagsInput } from 'touchmade/tags-input'

import copy from '@/copy/tags-input.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TagsInputPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.usesNote} title={copy.usesTitle}>
        <SampleCase api={copy.guestsApi} name={copy.guestsName} span="half">
          <TagsInput
            defaultValue={copy.guests}
            entrance="none"
            label={copy.guestsLabel}
          />
        </SampleCase>

        <SampleCase api={copy.limitApi} name={copy.limitName} span="half">
          <TagsInput
            defaultValue={copy.limitTags}
            entrance="none"
            label={copy.limitLabel}
            words={{ listIsFull: copy.limitWords }}
            maxTags={3}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <TagsInput
            entrance="none"
            invalid={true}
            label={copy.invalidLabel}
            placeholder={copy.invalidPlaceholder}
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <TagsInput
            defaultValue={copy.disabledTags}
            disabled={true}
            entrance="none"
            label={copy.disabledLabel}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.languageNote} title={copy.languageTitle}>
        <SampleCase api={copy.languageApi} name={copy.languageName} span="half">
          <View dir="rtl" style={looks.fullWidth}>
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function describeDoubleInHebrew(tag: string): string {
  return `${copy.languageDouble} ${tag}`
}

function describeRemovalInHebrew(tag: string): string {
  return `${copy.languageRemove} ${tag}`
}

const looks = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
})
