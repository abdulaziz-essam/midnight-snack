import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/cards/Card';
import { colors, fonts } from '../theme';
import type { StoryPage } from './pages';
import { StoryImage } from './StoryImage';
import { WritingText } from './WritingText';

type Props = {
  pages: StoryPage[];
  onDone: () => void;
};

export function StoryCard({ pages, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const page = pages[index];
  const last = index === pages.length - 1;

  const next = () => {
    if (last) onDone();
    else setIndex(index + 1);
  };

  return (
    <Card
      title={page.title}
      actions={[
        { label: 'Skip', onPress: onDone, ghost: true },
        { label: last ? 'Begin' : 'Next', onPress: next },
      ]}
    >
      <View style={styles.image}>
        <StoryImage key={page.scene} scene={page.scene} />
      </View>
      <WritingText key={index} text={page.text} />
      <Text style={styles.count}>{index + 1} / {pages.length}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  image: { alignItems: 'center', alignSelf: 'center', marginVertical: 4 },
  count: { fontFamily: fonts.body, fontSize: 18, color: colors.muted },
});
