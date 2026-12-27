import { design } from 'touchmade/design'
import { FeaturedIcon } from 'touchmade/featured-icon'
import { PlusMark } from 'touchmade/marks'

export function FeaturedIconSample() {
  return (
    <FeaturedIcon entrance="none">
      <PlusMark color={design.foreground} />
    </FeaturedIcon>
  )
}
