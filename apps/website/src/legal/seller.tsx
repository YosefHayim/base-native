import { View } from 'react-native'

import { legalFacts } from './facts'
import { emailLink } from './link-addresses'
import { LegalLinks } from './links'
import { LegalPoint } from './point'

export function Seller() {
  const { sellerName, sellerCountry, officeAddress } = legalFacts

  return (
    <View role="list">
      <LegalPoint name="Name" text={sellerName} />
      {officeAddress != '' && (
        <LegalPoint name="Address" text={officeAddress} />
      )}
      <LegalPoint name="Country" text={sellerCountry} />
      <LegalPoint name="Email">
        <LegalLinks links={[emailLink]} />
      </LegalPoint>
    </View>
  )
}
