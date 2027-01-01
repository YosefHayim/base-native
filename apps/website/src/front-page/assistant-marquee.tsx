import { memo } from 'react'
import { BrandIcon, type BrandIconName } from 'touchmade/brand-icon'
import { Marquee } from 'touchmade/marquee'

import words from './words.json'

const { assistants } = words

// The kit's own row. It fades at both ends, waits under the pointer and stands
// still for a visitor who asked for less motion.
export const AssistantMarquee = memo(function AssistantMarquee() {
  return (
    <div id="front-assistants">
      <p>{assistants.line}</p>

      <div id="front-assistants-row">
        <Marquee gap={44} label={assistants.label} speed={28}>
          {assistants.list.map(function showAssistant({ name, icon }) {
            return (
              <span className="front-assistant" key={name}>
                <BrandIcon height={22} name={icon as BrandIconName} />
                {name}
              </span>
            )
          })}
        </Marquee>
        <i aria-hidden="true" />
        <i aria-hidden="true" />
      </div>
    </div>
  )
})
