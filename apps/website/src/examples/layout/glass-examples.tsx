import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Glass, type GlassVariant } from 'touchmade/glass'

import copy from '@/copy/glass.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  MadeiraPicture,
  type MadeiraPlace,
} from '@/examples/overlays/expanding-card-pictures'

const BLACK = '#000000'
const WHITE = '#ffffff'

interface OnPictureProps {
  children: ReactNode
  place: MadeiraPlace
}

interface SummitCardProps {
  variant: GlassVariant
}

export function GlassExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <ExampleCase api={copy.regularApi} name={copy.regularName} span="half">
          <SummitCard variant="regular" />
        </ExampleCase>
        <ExampleCase api={copy.clearApi} name={copy.clearName} span="half">
          <SummitCard variant="clear" />
        </ExampleCase>
        <ExampleCase api={copy.solidApi} name={copy.solidName} span="half">
          <SummitCard variant="solid" />
        </ExampleCase>
        <ExampleCase
          api={copy.contrastApi}
          name={copy.contrastName}
          span="half"
        >
          <View style={styles.picture}>
            <View style={styles.halves}>
              <View style={styles.blackHalf} />
              <View style={styles.whiteHalf} />
            </View>
            <Glass style={styles.card}>
              <Text style={styles.title}>{copy.contrastWords}</Text>
            </Glass>
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.barsApi} name={copy.barsName} span="half">
          <OnPicture place="headland">
            <Glass layout="top-bar" style={[styles.bar, styles.topBar]}>
              <Text style={styles.title}>{copy.barsTop}</Text>
            </Glass>
            <Glass layout="bottom-bar" style={[styles.bar, styles.bottomBar]}>
              <Text style={styles.line}>{copy.barsBottom}</Text>
            </Glass>
          </OnPicture>
        </ExampleCase>
        <ExampleCase api={copy.pillApi} name={copy.pillName} span="half">
          <OnPicture place="waterfall">
            <Glass layout="pill" style={styles.pill}>
              <Text style={styles.line}>{copy.pillWords}</Text>
            </Glass>
          </OnPicture>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function OnPicture({ children, place }: OnPictureProps) {
  return (
    <View style={styles.picture}>
      <View style={styles.behind}>
        <MadeiraPicture place={place} />
      </View>
      {children}
    </View>
  )
}

function SummitCard({ variant }: SummitCardProps) {
  return (
    <OnPicture place="peaks">
      <Glass style={styles.card} variant={variant}>
        <Text style={styles.title}>{copy.sampleTitle}</Text>
        <Text style={styles.line}>{copy.sampleLine}</Text>
      </Glass>
    </OnPicture>
  )
}

const styles = StyleSheet.create({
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
