import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { ExampleArticle } from './examples'
import copy from './words.json'

export function ArticleScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <ExampleArticle article={copy.article} />
    </ScreenCardPicture>
  )
}
