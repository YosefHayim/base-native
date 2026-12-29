import { Alert, AlertDescription, AlertTitle } from 'touchmade/alert'

const news = {
  title: 'We are closed on Friday',
  line: 'Orders from Thursday evening leave on Sunday.',
}

export function AlertPiece() {
  return (
    <Alert>
      <AlertTitle>{news.title}</AlertTitle>
      <AlertDescription>{news.line}</AlertDescription>
    </Alert>
  )
}
