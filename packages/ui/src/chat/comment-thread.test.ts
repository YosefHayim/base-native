import { describe, expect, it } from 'vitest'

import {
  countComments,
  deleteComment,
  editComment,
  foldThread,
  hasWords,
  type ThreadComment,
} from './comment-thread-rules'

const noa = { id: 'noa', name: 'Noa Peretz' }

function writeComment(id: string): ThreadComment {
  return { id, author: noa, text: `Words of ${id}`, timeLabel: '09:12' }
}

function readIds(comments: readonly ThreadComment[]) {
  return comments.map(function readId(comment) {
    return comment.id
  })
}

const longThread = ['question', 'one', 'two', 'three', 'four', 'five'].map(
  writeComment,
)

describe('comment thread', function describeThread() {
  it('keeps the question and the two latest answers in sight', function checkFold() {
    const { opening, hiddenCount, answers } = foldThread(longThread, false)

    expect(opening?.id).toBe('question')
    expect(hiddenCount).toBe(3)
    expect(readIds(answers)).toEqual(['four', 'five'])
  })

  it('never hides a single answer behind a line', function checkSingle() {
    const { hiddenCount, answers } = foldThread(longThread.slice(0, 4), false)

    expect(hiddenCount).toBe(0)
    expect(readIds(answers)).toEqual(['one', 'two', 'three'])
  })

  it('shows every answer once it is unfolded', function checkUnfolded() {
    const { hiddenCount, answers } = foldThread(longThread, true)

    expect(hiddenCount).toBe(0)
    expect(answers).toHaveLength(5)
  })

  it('leaves the place of a deleted question that has answers', function checkQuestion() {
    const comments = deleteComment(longThread, 'question')

    expect(comments).toHaveLength(6)
    expect(comments[0]).toMatchObject({ deleted: true, text: '' })
    expect(countComments(comments)).toBe(5)
  })

  it('takes a deleted answer out completely', function checkAnswer() {
    const comments = deleteComment(longThread, 'two')

    expect(readIds(comments)).not.toContain('two')
    expect(comments[0]?.deleted).toBeUndefined()
  })

  it('a question without answers goes away completely', function checkLonely() {
    expect(deleteComment(longThread.slice(0, 1), 'question')).toEqual([])
  })

  it('changes only the edited comment', function checkEdit() {
    const edited = { ...writeComment('two'), text: 'New', edited: true }
    const comments = editComment(longThread, edited)

    expect(comments[2]).toEqual(edited)
    expect(comments[1]).toBe(longThread[1])
  })

  it('does not count spaces and empty lines as words', function checkWords() {
    expect(hasWords(' \n ')).toBe(false)
    expect(hasWords(' ok ')).toBe(true)
  })
})
