import { Button } from 'touchmade/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'touchmade/card'

const lesson = {
  title: 'Yoga in the park',
  time: 'Saturday at 9:00, for one hour',
}

export function CardPiece() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{lesson.title}</CardTitle>
        <CardDescription>{lesson.time}</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button label="Save my place" variant="outline" />
      </CardFooter>
    </Card>
  )
}
