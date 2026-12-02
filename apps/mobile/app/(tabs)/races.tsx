import { FlatList, StyleSheet } from 'react-native';
import { races, type Race } from '@workout-app/core';

import { Text, View } from '@/components/Themed';

const RaceRow = ({ race }: { race: Race }) => (
  <View style={styles.row}>
    <Text style={styles.rowTitle}>{race.name}</Text>
    <Text style={styles.rowSubtitle}>
      {race.date} · {race.location}
    </Text>
  </View>
);

export default function RacesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Races</Text>

      <FlatList
        style={styles.list}
        data={races}
        keyExtractor={(race) => race.id}
        renderItem={({ item }) => <RaceRow race={item} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  list: {
    marginTop: 16,
  },
  row: {
    paddingVertical: 12,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  rowSubtitle: {
    marginTop: 2,
    fontSize: 13,
    opacity: 0.6,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#00000022',
  },
});
