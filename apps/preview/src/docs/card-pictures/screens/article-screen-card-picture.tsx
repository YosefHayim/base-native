import copy from '@/copy/article-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { ExampleArticle } from '@/examples/screens/article-screen-examples'

export function ArticleScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <ExampleArticle article={copy.article} />
    </ScreenCardPicture>
  )
}
