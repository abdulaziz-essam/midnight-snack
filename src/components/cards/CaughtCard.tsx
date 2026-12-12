import { Card } from './Card';
import { CardText } from './CardText';

type Props = {
  onRetry: () => void;
};

export function CaughtCard({ onRetry }: Props) {
  return (
    <Card title="Caught" actions={[{ label: 'Try again', onPress: onRetry }]}>
      <CardText>It found you in the dark. Try another route, or wait in a box until it passes.</CardText>
    </Card>
  );
}
