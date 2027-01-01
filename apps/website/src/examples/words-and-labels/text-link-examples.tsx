import { StyleSheet } from 'react-native'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'
import { TextLink } from 'touchmade/text-link'

import copy from '@/copy/text-link.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TextLinkExamples() {
  // The link is only an example. Its address is a real page of this website,
  // because search engines follow it.
  function stayHere() {}

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.placesNote} title={copy.placesTitle}>
        <ExampleCase api={copy.inAppApi} name={copy.inAppName} span="half">
          <Text style={styles.words}>
            {copy.sampleBefore}
            <TextLink href="/terms" onOpenInApp={stayHere}>
              {copy.sampleLink}
            </TextLink>
            {copy.sampleAfter}
          </Text>
        </ExampleCase>

        <ExampleCase api={copy.outsideApi} name={copy.outsideName} span="half">
          <Text style={styles.words}>
            {copy.outsideBefore}
            <TextLink href="https://example.com">{copy.outsideLink}</TextLink>
            {copy.outsideAfter}
          </Text>
        </ExampleCase>

        <ExampleCase api={copy.phoneApi} name={copy.phoneName} span="half">
          <Text style={styles.words}>
            {copy.phoneBefore}
            <TextLink href="tel:+31201234567">{copy.phoneLink}</TextLink>
            {copy.phoneAfter}
          </Text>
        </ExampleCase>

        <ExampleCase api={copy.refusedApi} name={copy.refusedName} span="half">
          <Text style={styles.words}>
            {copy.refusedBefore}
            <TextLink href={copy.refusedAddress}>{copy.refusedLink}</TextLink>
            {copy.refusedAfter}
          </Text>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.linesNote} title={copy.linesTitle}>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <Text style={styles.words}>
            {copy.longBefore}
            <TextLink href="https://example.com/journal">
              {copy.longLink}
            </TextLink>
            {copy.longAfter}
          </Text>
        </ExampleCase>

        <ExampleCase api={copy.addressApi} name={copy.addressName} span="half">
          <Text style={styles.words}>
            {copy.addressBefore}
            <TextLink href={copy.addressLink}>{copy.addressLink}</TextLink>
            {copy.addressAfter}
          </Text>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  words: {
    width: '100%',
    color: design.mutedForeground,
    fontSize: 16,
    lineHeight: 25,
  },
})
