import { FeaturedIcon } from 'base-native/featured-icon'
import { PlusMark } from 'base-native/marks'
import { theme } from 'base-native/theme'

export function FeaturedIconSample() {
  return (
    <FeaturedIcon entrance="none">
      <PlusMark color={theme.foreground} />
    </FeaturedIcon>
  )
}
