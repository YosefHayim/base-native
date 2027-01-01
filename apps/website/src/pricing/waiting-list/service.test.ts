import { afterEach, describe, expect, it, vi } from 'vitest'

import { type JoinForm, waitingList } from './service'

// Stands in for our backend. Nothing leaves this computer.
function answerWith(status: number) {
  const fakeBackend = vi.fn(async function answer(
    _address: string,
    _message: RequestInit,
  ) {
    return { status }
  })

  vi.stubGlobal('fetch', fakeBackend)

  return fakeBackend
}

const joinForm: JoinForm = {
  listName: 'newsletter',
  email: ' ada@example.com ',
  robotTrap: '',
}

describe('the email lists', function describeList() {
  afterEach(function removeFakeBackend() {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sends the address without spaces, the list and the robot trap', async function checkForm() {
    const fakeBackend = answerWith(202)

    await waitingList.join({ ...joinForm, robotTrap: 'https://spam.example' })

    const [, message] = fakeBackend.mock.calls[0] ?? []

    expect(JSON.parse(String(message?.body))).toEqual({
      email: 'ada@example.com',
      appName: 'newsletter',
      robotTrap: 'https://spam.example',
    })
  })

  it.each([
    [202, 'check-inbox'],
    [400, 'wrong-email'],
    [429, 'too-many'],
    [500, 'failed'],
    [503, 'full-today'],
  ])(
    'answers %i of the backend with "%s"',
    async function checkAnswer(status, answer) {
      answerWith(status)

      expect(await waitingList.join(joinForm)).toBe(answer)
    },
  )

  it('says that it failed when there is no connection', async function checkOffline() {
    vi.stubGlobal('fetch', async function loseConnection() {
      throw new TypeError('Failed to fetch')
    })
    vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})

    expect(await waitingList.join(joinForm)).toBe('failed')
  })

  it('stops waiting for a backend that never answers', async function checkSilence() {
    vi.stubGlobal(
      'fetch',
      function waitForEver(_address: string, { signal }: RequestInit) {
        return new Promise(function endWithSignal(_resolve, reject) {
          signal?.addEventListener('abort', function stopWaiting() {
            reject(signal.reason)
          })
        })
      },
    )
    vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
    vi.spyOn(AbortSignal, 'timeout').mockImplementation(function stopSoon() {
      const stopper = new AbortController()

      setTimeout(function stop() {
        stopper.abort()
      }, 10)

      return stopper.signal
    })

    const answer = await Promise.race([
      waitingList.join(joinForm),
      new Promise(function giveUp(resolve) {
        setTimeout(resolve, 200, 'still waiting')
      }),
    ])

    expect(answer).toBe('failed')
  })

  it('puts somebody on the list only with a code that the backend knows', async function checkCodes() {
    answerWith(204)
    expect(await waitingList.confirm('a-code')).toBe('on-the-list')

    answerWith(404)
    expect(await waitingList.confirm('a-code')).toBe('old-link')

    answerWith(400)
    expect(await waitingList.confirm('half-a-code')).toBe('old-link')
  })

  it('never says that somebody left when the backend did not answer', async function checkLeaving() {
    answerWith(500)

    expect(await waitingList.leave('a-code')).toBe('failed')
  })

  it('tells somebody with half a link that the link is the problem, not the connection', async function checkBrokenLink() {
    answerWith(400)

    expect(await waitingList.leave('half-a-code')).toBe('old-link')
  })
})
