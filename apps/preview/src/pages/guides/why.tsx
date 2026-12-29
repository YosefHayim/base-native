import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { TapeMeasure } from 'touchmade/tape-measure'

import copy from '@/copy/why.json'
import { TearTicketCardPicture } from '@/docs/card-pictures/play/tear-ticket-card-picture'
import { writeWithComponentCount } from '@/docs/catalogue/catalogue'
import componentFacts from '@/docs/catalogue/component-facts.json'
import { GuidePage } from '@/docs/guide/guide-page'
import { GuideScene } from '@/docs/guide/guide-scene'
import { GuideLink, GuideSection, GuideText } from '@/docs/guide/guide-text'
import { githubUrl } from '@/docs/shell/docs-urls'
import { HoverLink } from '@/docs/shell/hover-link'
import { docsColors } from '@/docs/theme/docs-colors'

import { DressedBooking } from './dressed-booking'
import { MeasuredSignUp } from './measured-sign-up'
import { NamedFacts } from './named-facts'
import { ThreeRequests } from './three-requests'
import { TravellingCalendar } from './travelling-calendar'

const sections = [
  { id: 'drafts', title: copy.drafts.title },
  { id: 'found', title: copy.found.title },
  { id: 'finished-parts', title: copy.parts.title },
  { id: 'finished', title: copy.finished.title },
  { id: 'your-look', title: copy.looks.title },
  { id: 'your-file', title: copy.yours.title },
  { id: 'assistant-alone', title: copy.alone.title },
  { id: 'other-kits', title: copy.others.title },
  { id: 'cost', title: copy.cost.title },
]

const componentsAlone = Object.values(componentFacts.byInstallCommand).filter(
  function needsNothingElse(facts) {
    return facts.needsSvg == false
  },
)

const fileLines = copy.yours.lines.map(function fillCounts(line) {
  const lineWithCount = writeWithComponentCount(line)

  return lineWithCount.replace('{alone}', String(componentsAlone.length))
})

export function WhyGuide() {
  return (
    <GuidePage
      lead={copy.lead}
      searchTitle={copy.searchTitle}
      sections={sections}
      title={copy.title}
    >
      <GuideSection id="drafts" title={copy.drafts.title}>
        <GuideText lines={copy.drafts.before} />
        <ThreeRequests />
      </GuideSection>

      <GuideSection id="found" title={copy.found.title}>
        <GuideText lines={[copy.found.intro]} />
        <NamedFacts facts={copy.found.faults} />
        <GuideText lines={copy.found.after} />
      </GuideSection>

      <GuideSection id="finished-parts" title={copy.parts.title}>
        <GuideText lines={copy.parts.lines} />
        <MeasuredSignUp />
        <GuideText lines={copy.parts.after} />
        <GuideLink href="/with-ai" label={copy.parts.link} />
      </GuideSection>

      <GuideSection id="finished" title={copy.finished.title}>
        <GuideText lines={copy.finished.lines} />
        <TravellingCalendar />
        <GuideText lines={copy.finished.after} />
        <GuideLink
          href="/components"
          label={writeWithComponentCount(copy.finished.link)}
        />
      </GuideSection>

      <GuideSection id="your-look" title={copy.looks.title}>
        <GuideText lines={copy.looks.lines} />
        <DressedBooking />
        <GuideText lines={copy.looks.more} />
        <GuideScene id="why-boring">
          <View style={looks.pair}>
            <View style={looks.piece}>
              <View style={looks.toy}>
                <TapeMeasure
                  defaultValue={172}
                  label={copy.looks.height}
                  style={looks.tape}
                  unitLabel={copy.looks.heightUnit}
                />
              </View>
              <Text style={looks.toyName}>{copy.looks.tapeCaption}</Text>
            </View>
            <View style={looks.piece}>
              <View style={looks.toy}>
                <TearTicketCardPicture />
              </View>
              <Text style={looks.toyName}>{copy.looks.ticketCaption}</Text>
            </View>
          </View>
        </GuideScene>
      </GuideSection>

      <GuideSection id="your-file" title={copy.yours.title}>
        <GuideText lines={fileLines} />
        <GuideLink href="/your-code" label={copy.yours.link} />
      </GuideSection>

      <GuideSection id="assistant-alone" title={copy.alone.title}>
        <GuideText lines={copy.alone.lines} />
      </GuideSection>

      <GuideSection id="other-kits" title={copy.others.title}>
        <GuideText lines={copy.others.lines} />
        <View>{copy.others.kits.map(showKit)}</View>
        <Text style={looks.checked}>{copy.others.checked}</Text>
        <GuideLink
          href={`${githubUrl}/issues/new`}
          label={copy.others.report}
        />
      </GuideSection>

      <GuideSection id="cost" title={copy.cost.title}>
        <GuideText lines={copy.cost.lines} />
      </GuideSection>
    </GuidePage>
  )
}

interface OtherKit {
  name: string
  address: string
  when: string
  strength: string
}

function showKit({ name, address, when, strength }: OtherKit) {
  return (
    <View key={name} style={looks.kit}>
      <Text style={looks.kitWhen}>{when}</Text>
      <HoverLink
        href={address as `https://${string}`}
        hoveredStyle={looks.hoveredKit}
        style={looks.kitLink}
      >
        <Text style={looks.kitName}>{name}</Text>
      </HoverLink>
      <Text style={looks.kitStrength}>{strength}</Text>
    </View>
  )
}

// The tape brings a plate of its own, and here it lies on the page's.
const NO_PLATE = 'transparent'

const looks = StyleSheet.create({
  pair: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'center',
    columnGap: 72,
    rowGap: 40,
  },
  piece: {
    alignItems: 'center',
    gap: 20,
  },
  toy: {
    minHeight: 190,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tape: {
    width: 220,
    backgroundColor: NO_PLATE,
  },
  toyName: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  kit: {
    paddingVertical: 22,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  kitWhen: {
    color: docsColors.reading,
    fontSize: 17,
    lineHeight: 27,
  },
  kitLink: {
    minHeight: 40,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    borderRadius: 6,
  },
  hoveredKit: {
    opacity: 0.7,
  },
  kitName: {
    color: docsColors.accent,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 26,
  },
  kitStrength: {
    color: design.mutedForeground,
    fontSize: 15.5,
    lineHeight: 25,
  },
  checked: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 22,
  },
})
