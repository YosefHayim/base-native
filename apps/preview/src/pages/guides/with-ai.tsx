import copy from '@/copy/with-ai.json'
import { writeWithComponentCount } from '@/docs/catalogue/catalogue'
import { CommandLine } from '@/docs/component-page/command-line'
import { GuidePage } from '@/docs/guide/guide-page'
import {
  GuideLink,
  GuidePrompt,
  GuideSection,
  GuideText,
} from '@/docs/guide/guide-text'
import { githubUrl, siteUrl } from '@/docs/shell/docs-urls'

import { NamedFacts } from './named-facts'

const sections = [
  { id: 'skill', title: copy.skill.title },
  { id: 'known-screens', title: copy.known.title },
  { id: 'unknown-names', title: copy.unknown.title },
  { id: 'stuck', title: copy.stuck.title },
  { id: 'component-page', title: copy.page.title },
]

export function WithAiGuide() {
  return (
    <GuidePage
      lead={copy.lead}
      searchTitle={copy.searchTitle}
      sections={sections}
      title={copy.title}
    >
      <GuideSection id="skill" title={copy.skill.title}>
        <GuideText lines={[copy.skill.line]} />
        <CommandLine command={copy.skill.command} />
        <GuideText lines={copy.skill.after} />
        <GuidePrompt words={copy.skill.prompt} />
        <GuideLink
          href={`${githubUrl}/tree/main/skills/touchmade`}
          label={copy.skill.link}
        />
      </GuideSection>

      <GuideSection id="known-screens" title={copy.known.title}>
        <GuideText lines={[copy.known.line]} />
        <GuidePrompt words={copy.known.prompt} />
        <GuideText lines={[copy.known.aroundLine]} />
        <GuidePrompt words={copy.known.around} />
        <GuideText lines={copy.known.after} />
        <GuideLink href="/first-screen" label={copy.known.link} />
      </GuideSection>

      <GuideSection id="unknown-names" title={copy.unknown.title}>
        <GuideText lines={[copy.unknown.line]} />
        <GuidePrompt words={copy.unknown.prompt} />
        <GuideText lines={copy.unknown.after} />
        <GuideLink href={`${siteUrl}/llms.txt`} label={copy.unknown.link} />
      </GuideSection>

      <GuideSection id="stuck" title={copy.stuck.title}>
        <GuideText lines={[copy.stuck.line]} />
        <NamedFacts facts={copy.stuck.tips} />
      </GuideSection>

      <GuideSection id="component-page" title={copy.page.title}>
        <GuideText lines={[copy.page.line]} />
        <GuideLink
          href="/components"
          label={writeWithComponentCount(copy.page.link)}
        />
      </GuideSection>
    </GuidePage>
  )
}
