import { MarketingTeamSections } from 'base-native/marketing-team-sections'
import { useState } from 'react'

import copy from '@/copy/marketing-team-sections.json'
import { MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingTeamSectionsShowcase() {
  const [areRolesShown, setAreRolesShown] = useState(false)

  function handlePrimaryPress() {
    setAreRolesShown(areRolesShown == false)
  }

  let primaryAction = copy.showcase.primaryAction

  if (areRolesShown) {
    primaryAction = copy.showcase.primaryPressed
  }

  const teamCopy = { ...copy.showcase, primaryAction }

  return (
    <MarketingSheet>
      <MarketingTeamSections
        copy={teamCopy}
        entrance="none"
        onPrimaryPress={handlePrimaryPress}
        variant="simple04"
      />
    </MarketingSheet>
  )
}
