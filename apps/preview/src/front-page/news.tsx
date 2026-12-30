import { type KeyboardEvent, useRef, useState } from 'react'
import { StyleSheet } from 'react-native'
import { hasEmailShape } from 'touchmade/email-address'
import { StatusButton } from 'touchmade/status-button'
import { TextField } from 'touchmade/text-field'

import { waitingListLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { type JoinAnswer, waitingList } from '@/pricing/waiting-list/service'

import { NewsLetter } from './news-letter'
import { WhenNear } from './when-near'
import words from './words.json'

type NewsState = 'open' | 'empty' | 'sending' | JoinAnswer

const { news } = words

const LETTER_WIDTH = 400
const LETTER_HEIGHT = 390

// One field for the newsletter, beside an example of what it brings.
export function News() {
  const [email, setEmail] = useState('')
  const [newsState, setNewsState] = useState<NewsState>('open')
  const robotTrapRef = useRef<HTMLInputElement>(null)

  function changeEmail(typedEmail: string) {
    setEmail(typedEmail)
    setNewsState('open')
  }

  async function joinList() {
    if (newsState == 'sending') {
      return
    }

    if (email.trim() == '') {
      setNewsState('empty')
      return
    }

    if (hasEmailShape(email) == false) {
      setNewsState('wrong-email')
      return
    }

    setNewsState('sending')

    const answer = await waitingList.join({
      listName: 'newsletter',
      email,
      robotTrap: robotTrapRef.current?.value ?? '',
    })

    setNewsState(answer)
  }

  // The field would lose the focus on Enter, and then nobody can correct it.
  function joinOnEnter(event: KeyboardEvent) {
    if (event.key == 'Enter' && event.target instanceof HTMLInputElement) {
      event.preventDefault()
      event.stopPropagation()
      joinList()
    }
  }

  const isRefused = newsState == 'empty' || newsState == 'wrong-email'
  const isProblem =
    isRefused ||
    newsState == 'too-many' ||
    newsState == 'full-today' ||
    newsState == 'failed'

  return (
    <section id="rows-news">
      <div id="rows-news-words">
        <h2>{news.title}</h2>
        <p>{news.line}</p>

        <form noValidate onKeyDownCapture={joinOnEnter}>
          <div id="rows-news-field">
            <TextField
              entrance="none"
              invalid={isRefused}
              kind="email"
              label={news.field}
              placeholder={news.placeholder}
              style={styles.field}
              value={email}
              onChangeText={changeEmail}
            />
            <StatusButton
              entrance="none"
              label={news.join}
              words={{ loading: news.sending }}
              status={pickButtonStatus(newsState)}
              onPress={joinList}
            />
          </div>
          <input
            ref={robotTrapRef}
            aria-hidden
            autoComplete="off"
            id="rows-news-trap"
            name="website"
            tabIndex={-1}
            type="text"
          />
          <p aria-live="polite" data-problem={isProblem} id="rows-news-answer">
            {news.answers[newsState].replace('{email}', email.trim())}
          </p>
          <LegalLinks links={waitingListLinks} />
        </form>
      </div>

      <div id="rows-news-letter">
        <WhenNear style={styles.letter}>
          <NewsLetter />
        </WhenNear>
      </div>
    </section>
  )
}

function pickButtonStatus(newsState: NewsState) {
  if (newsState == 'sending') {
    return 'loading'
  }

  return 'idle'
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
  },
  letter: {
    width: '100%',
    maxWidth: LETTER_WIDTH,
    minHeight: LETTER_HEIGHT,
  },
})
