import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { Marquee } from 'touchmade/marquee'

import copy from '@/copy/marquee.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function MarqueeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.speedNote} title={copy.speedTitle}>
        <ExampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <Marquee gap={36} label={copy.partnersLabel} speed={20}>
            {copy.partners.map(showPartner)}
          </Marquee>
        </ExampleCase>

        <ExampleCase api={copy.fastApi} name={copy.fastName} span="half">
          <Marquee
            direction="end"
            gap={36}
            label={copy.partnersLabel}
            speed={90}
          >
            {copy.partners.map(showPartner)}
          </Marquee>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.contentNote} title={copy.contentTitle}>
        <ExampleCase api={copy.shortApi} name={copy.shortName} span="third">
          <Marquee gap={48} label={copy.citiesLabel}>
            {copy.cities.map(showPartner)}
          </Marquee>
        </ExampleCase>

        <ExampleCase api={copy.plateApi} name={copy.plateName} span="third">
          <View style={styles.plate}>
            <Marquee
              edgeColor={design.primary}
              gap={32}
              pauseOnHover={false}
              label={copy.noticesLabel}
            >
              {copy.notices.map(showNotice)}
            </Marquee>
          </View>
        </ExampleCase>

        <ExampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="third"
        >
          <View style={styles.wide}>
            <DirectionProvider direction="rtl" entrance="none">
              <Marquee gap={28} label={copy.citiesLabel}>
                {copy.hebrewCities.map(showPartner)}
              </Marquee>
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function showPartner(partner: string) {
  return (
    <Text key={partner} style={styles.partner}>
      {partner}
    </Text>
  )
}

function showNotice(notice: string) {
  return (
    <Text key={notice} style={styles.notice}>
      {notice}
    </Text>
  )
}

const styles = StyleSheet.create({
  partner: {
    color: design.mutedForeground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  plate: {
    alignSelf: 'stretch',
    overflow: 'hidden',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: design.primary,
  },
  notice: {
    color: design.primaryForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  wide: {
    alignSelf: 'stretch',
  },
})
