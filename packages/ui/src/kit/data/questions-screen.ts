import type { Question, QuestionAnswers } from 'touchmade/questions-screen'

// Sample questions. Write your own here, or ask your server for them.
export async function loadQuestions(): Promise<Question[]> {
  return [
    {
      id: 'goal',
      kind: 'one',
      title: 'What brings you here?',
      choices: [
        { id: 'work', label: 'My work' },
        { id: 'home', label: 'My home' },
        { id: 'looking', label: 'Just looking' },
      ],
    },
    {
      id: 'topics',
      kind: 'many',
      title: 'What do you want to see first?',
      choices: [
        { id: 'orders', label: 'Orders' },
        { id: 'messages', label: 'Messages' },
        { id: 'numbers', label: 'Numbers' },
      ],
    },
  ]
}

// Send the answers to your own server here.
export async function saveAnswers(_answers: QuestionAnswers) {}
