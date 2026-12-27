import { design } from 'base-native/design'
import { Glass, type GlassVariant } from 'base-native/glass'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/glass.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { MadeiraPicture, type MadeiraPlace } from './expanding-card-pictures'

const BLACK = '#000000'
const WHITE = '#ffffff'

interface OnPictureProps {
  children: ReactNode
  place: MadeiraPlace
}

interface SummitCardProps {
  variant: GlassVariant
}

export function GlassPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <SampleCase api={copy.regularApi} name={copy.regularName} span="half">
          <SummitCard variant="regular" />
        </SampleCase>
        <SampleCase api={copy.clearApi} name={copy.clearName} span="half">
          <SummitCard variant="clear" />
        </SampleCase>
        <SampleCase api={copy.solidApi} name={copy.solidName} span="half">
          <SummitCard variant="solid" />
        </SampleCase>
        <SampleCase api={copy.contrastApi} name={copy.contrastName} span="half">
          <View style={looks.picture}>
            <View style={looks.halves}>
              <View style={looks.blackHalf} />
              <View style={looks.whiteHalf} />
            </View>
            <Glass style={looks.card}>
              <Text style={looks.title}>{copy.contrastWords}</Text>
            </Glass>
          </View>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.barsApi} name={copy.barsName} span="half">
          <OnPicture place="headland">
            <Glass layout="top-bar" style={[looks.bar, looks.topBar]}>
              <Text style={looks.title}>{copy.barsTop}</Text>
            </Glass>
            <Glass layout="bottom-bar" style={[looks.bar, looks.bottomBar]}>
              <Text style={looks.line}>{copy.barsBottom}</Text>
            </Glass>
          </OnPicture>
        </SampleCase>
        <SampleCase api={copy.pillApi} name={copy.pillName} span="half">
          <OnPicture place="waterfall">
            <Glass layout="pill" style={looks.pill}>
              <Text style={looks.line}>{copy.pillWords}</Text>
            </Glass>
          </OnPicture>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function OnPicture({ children, place }: OnPictureProps) {
  return (
    <View style={looks.picture}>
      <View style={looks.behind}>
        <MadeiraPicture place={place} />
      </View>
      {children}
    </View>
  )
}

function SummitCard({ variant }: SummitCardProps) {
  return (
    <OnPicture place="peaks">
      <Glass style={looks.card} variant={variant}>
        <Text style={looks.title}>{copy.sampleTitle}</Text>
        <Text style={looks.line}>{copy.sampleLine}</Text>
      </Glass>
    </OnPicture>
  )
}

const looks = StyleSheet.create({
  picture: {
    width: '100%',
    height: 200,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  behind: {
    ...StyleSheet.absoluteFill,
  },
  halves: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
  },
  blackHalf: {
    flex: 1,
    backgroundColor: BLACK,
  },
  whiteHalf: {
    flex: 1,
    backgroundColor: WHITE,
  },
  card: {
    gap: 2,
    margin: 14,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  line: {
    color: design.foreground,
    fontSize: 14,
  },
  bar: {
    position: 'absolute',
    start: 0,
    end: 0,
    height: 46,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  topBar: {
    top: 0,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  bottomBar: {
    bottom: 0,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    alignItems: 'center',
  },
  pill: {
    marginBottom: 18,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
})
