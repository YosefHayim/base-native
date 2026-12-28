import copy from '@/copy/first-screen.json'
import { GuidePage } from '@/docs/guide/guide-page'
import { GuideScene } from '@/docs/guide/guide-scene'
import {
  GuideCode,
  GuideFile,
  GuideLink,
  GuideSection,
  GuideText,
} from '@/docs/guide/guide-text'
import { ScreenPhone } from '@/docs/screen-phone'

import { SignUpWalk } from './sign-up-walk'

const sections = [
  { id: 'result', title: copy.result.title },
  { id: 'screens', title: copy.bring.title },
  { id: 'server', title: copy.server.title },
  { id: 'sign-up', title: copy.signUp.title },
  { id: 'code', title: copy.code.title },
  { id: 'done', title: copy.done.title },
  { id: 'color', title: copy.color.title },
  { id: 'fields', title: copy.fields.title },
  { id: 'assistant', title: copy.assistant.title },
]

export function FirstScreenGuide() {
  return (
    <GuidePage
      lead={copy.lead}
      searchTitle={copy.searchTitle}
      sections={sections}
      title={copy.title}
    >
      <GuideSection id="result" title={copy.result.title}>
        <GuideText lines={[copy.result.line]} />
        <GuideScene id="first-result">
          <ScreenPhone hint={copy.result.hint}>
            <SignUpWalk />
          </ScreenPhone>
        </GuideScene>
      </GuideSection>

      <GuideSection id="screens" step={1} title={copy.bring.title}>
        <GuideText lines={[copy.bring.line]} />
        <GuideCode sample={copy.bring.commands} />
        <GuideLink href="/getting-started" label={copy.bring.link} />
      </GuideSection>

      <GuideSection id="server" step={2} title={copy.server.title}>
        <GuideText lines={[copy.server.line]} />
        <GuideFile code={copy.server.code} name={copy.server.file} />
        <GuideText lines={[copy.server.after]} />
      </GuideSection>

      <GuideSection id="sign-up" step={3} title={copy.signUp.title}>
        <GuideText lines={[copy.signUp.line]} />
        <GuideFile code={copy.signUp.code} name={copy.signUp.file} />
        <GuideText lines={[copy.signUp.after]} />
      </GuideSection>

      <GuideSection id="code" step={4} title={copy.code.title}>
        <GuideText lines={[copy.code.line]} />
        <GuideFile code={copy.code.code} name={copy.code.file} />
        <GuideText lines={[copy.code.after]} />
        {/* Goes away when 4.0.0 is on npm. */}
        <GuideText lines={[copy.code.mistakeInVersion3]} />
      </GuideSection>

      <GuideSection id="done" step={5} title={copy.done.title}>
        <GuideText lines={[copy.done.line]} />
        <GuideFile code={copy.done.code} name={copy.done.file} />
      </GuideSection>

      <GuideSection id="color" step={6} title={copy.color.title}>
        <GuideText lines={[copy.color.line]} />
        <GuideFile code={copy.color.code} name={copy.color.file} />
        <GuideText lines={[copy.color.after, copy.next.line]} />
        <GuideLink href="/components#screens" label={copy.next.link} />
      </GuideSection>

      <GuideSection id="fields" title={copy.fields.title}>
        <GuideText lines={[copy.fields.line]} />
        <GuideCode sample={copy.fields.code} />
      </GuideSection>

      <GuideSection id="assistant" title={copy.assistant.title}>
        <GuideText lines={copy.assistant.lines} />
        <GuideLink href="/with-ai" label={copy.assistant.link} />
      </GuideSection>
    </GuidePage>
  )
}
