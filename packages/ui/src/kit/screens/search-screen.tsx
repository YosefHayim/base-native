import { SearchScreen } from 'touchmade/search-screen'

import { searchIdeas, searchProducts } from '../data/search-screen'
import type { KitScreenProps } from '../kit-types'

export function SearchPage({ insets, openScreen, goBack }: KitScreenProps) {
  function handleOpen(productId: string) {
    openScreen('cart-screen', productId)
  }

  return (
    <SearchScreen
      autoFocus={false}
      ideas={searchIdeas}
      insets={insets}
      onBack={goBack}
      onOpen={handleOpen}
      onSearch={searchProducts}
    />
  )
}
