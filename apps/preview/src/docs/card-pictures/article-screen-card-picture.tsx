import copy from '@/copy/article-screen.json'
import { ExampleArticle } from '@/pages/article-screen-examples'

import { ScreenCardPicture } from './screen-card-picture'

export function ArticleScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <ExampleArticle article={copy.article} />
    </ScreenCardPicture>
  )
}
