import {
  kitComponents,
  kitRoles,
  kitScreens,
} from 'touchmade/kit-command/kit-list.mjs'

import copy from '@/copy/app-kit.json'

import { KitSection } from './kit-section'
import { PickChips } from './pick-chips'

interface EveryChoiceProps {
  picks: readonly string[]
  // One line for each group, so the phone stays near on a narrow screen.
  isShort: boolean
  onToggle: (name: string) => void
}

export function EveryChoice({ picks, isShort, onToggle }: EveryChoiceProps) {
  return (
    <>
      <KitSection title={copy.componentsTitle}>
        {kitRoles.map(function showRole(role) {
          const componentsOfRole = kitComponents.filter(
            function hasRole(component) {
              return component.role == role
            },
          )

          return (
            <PickChips
              choices={componentsOfRole}
              isShort={isShort}
              key={role}
              picks={picks}
              title={copy.roles[role]}
              onToggle={onToggle}
            />
          )
        })}
      </KitSection>

      <KitSection title={copy.screensTitle}>
        <PickChips
          choices={kitScreens}
          isShort={isShort}
          picks={picks}
          title={copy.screensLine}
          onToggle={onToggle}
        />
      </KitSection>
    </>
  )
}
