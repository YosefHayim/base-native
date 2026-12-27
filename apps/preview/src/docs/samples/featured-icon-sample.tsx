import { design } from 'base-native/design'
import { FeaturedIcon } from 'base-native/featured-icon'
import { PlusMark } from 'base-native/marks'

export function FeaturedIconSample() {
  return (
    <FeaturedIcon entrance="none">
      <PlusMark color={design.foreground} />
    </FeaturedIcon>
  )
}
