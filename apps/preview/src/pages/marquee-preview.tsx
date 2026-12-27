import { design } from 'base-native/design'
import { DirectionProvider } from 'base-native/direction'
import { Marquee } from 'base-native/marquee'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/marquee.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MarqueePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.speedNote} title={copy.speedTitle}>
        <SampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <Marquee gap={36} label={copy.partnersLabel} speed={20}>
            {copy.partners.map(showPartner)}
          </Marquee>
        </SampleCase>

        <SampleCase api={copy.fastApi} name={copy.fastName} span="half">
          <Marquee
            direction="end"
            gap={36}
            label={copy.partnersLabel}
            speed={90}
          >
            {copy.partners.map(showPartner)}
          </Marquee>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.contentNote} title={copy.contentTitle}>
        <SampleCase api={copy.shortApi} name={copy.shortName} span="third">
          <Marquee gap={48} label={copy.citiesLabel}>
            {copy.cities.map(showPartner)}
          </Marquee>
        </SampleCase>

        <SampleCase api={copy.plateApi} name={copy.plateName} span="third">
          <View style={looks.plate}>
            <Marquee
              edgeColor={design.primary}
              gap={32}
              pauseOnHover={false}
              label={copy.noticesLabel}
            >
              {copy.notices.map(showNotice)}
            </Marquee>
          </View>
        </SampleCase>

        <SampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="third"
        >
          <View style={looks.wide}>
            <DirectionProvider direction="rtl" entrance="none">
              <Marquee gap={28} label={copy.citiesLabel}>
                {copy.hebrewCities.map(showPartner)}
              </Marquee>
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function showPartner(partner: string) {
  return (
    <Text key={partner} style={looks.partner}>
      {partner}
    </Text>
  )
}

function showNotice(notice: string) {
  return (
    <Text key={notice} style={looks.notice}>
      {notice}
    </Text>
  )
}

const looks = StyleSheet.create({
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
