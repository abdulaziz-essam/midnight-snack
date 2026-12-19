import { selectIsFirstLevel, selectLevelBriefing, type GameSnapshot } from '../../game/engine/selectors';
import { Card } from './Card';
import { CardText } from './CardText';

const FIRST_LEVEL_TIPS = [
  'The lights are out. Something is cleaning the kitchen in the dark.',
  '• Tap anywhere to walk there, or drag to draw an exact path.',
  '• Stay out of the vacuums’ light. Hide inside boxes.',
  '• Take every cookie, then escape through the pet door.',
  'Play with headphones.',
];

type Props = {
  snapshot: GameSnapshot;
  onStart: () => void;
};

export function IntroCard({ snapshot, onStart }: Props) {
  const lines = selectIsFirstLevel(snapshot) ? FIRST_LEVEL_TIPS : [selectLevelBriefing(snapshot)];
  return (
    <Card title={snapshot.levelName} actions={[{ label: 'Enter', onPress: onStart }]}>
      {lines.map((line) => (
        <CardText key={line}>{line}</CardText>
      ))}
    </Card>
  );
}
