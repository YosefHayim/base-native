import { ArticleScreen } from 'touchmade/article-screen'

import copy from '@/copy/article-screen.json'

import { exampleApp } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'

export const articleScreenPlayground = createPlayground({
  control: ArticleScreen,
  apiRows: copy.api,
  importsByPath: { 'touchmade/article-screen': { ArticleScreen } },
  isScreen: true,
  start: (
    <ArticleScreen
      author={{ name: 'Mira Sol' }}
      line="Close your eyes at the wheel, and the pot gets better."
      parts={[
        {
          kind: 'paragraph',
          text: 'In every first class I ask people to close their eyes. They laugh, and then the room goes quiet, and the clay in front of them stops wobbling.',
        },
        { kind: 'heading', text: 'Three breaths' },
        {
          kind: 'paragraph',
          text: 'Wet your hands, put them on the clay and breathe three times without shaping anything. Feel where it is higher. Then lean on that spot, slowly.',
        },
        { kind: 'quote', text: 'Eyes are late' },
        {
          kind: 'paragraph',
          text: 'By the time you see a wall lean, your fingers have known it for a full turn of the wheel. It works for bread too, and for a door that sticks.',
        },
      ]}
      publishedOn="10 December 2026"
      title="What your hands know before you do"
      onBack={exampleApp.opensAnotherScreen}
    />
  ),
  // It is read once, when the screen opens.
  leavesOut: ['firstPart'],
  kinds: {
    onBack: { type: 'handler', handler: exampleApp.opensAnotherScreen },
  },
  dataTypes: { parts: 'ArticlePart[]', author: 'ArticleAuthor' },
})
