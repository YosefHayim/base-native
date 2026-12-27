import copy from '@/copy/article-screen.json'
import { ExampleArticle } from '@/pages/article-screen-preview'

import { ScreenSample } from './screen-sample'

export function ArticleScreenSample() {
  return (
    <ScreenSample>
      <ExampleArticle article={copy.article} />
    </ScreenSample>
  )
}
