import { StyleSheet } from 'react-native';
import { formatDurationSeconds, getLast7DaysStats } from '@workout-app/core';

import { Text, View } from '@/components/Themed';

export default function DashboardScreen() {
  // No local persistence wired up on mobile yet — this proves the shared
  // @workout-app/core logic runs inside the RN bundle, not real activity data.
  const { totalDistanceKm, totalDurationSeconds } = getLast7DaysStats([]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Last 7 days</Text>
        <View style={styles.statsRow}>
          <Text style={styles.stat}>{totalDistanceKm} km</Text>
          <Text style={styles.stat}>{formatDurationSeconds(totalDurationSeconds)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  card: {
    marginTop: 24,
    width: '90%',
    borderRadius: 12,
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#00000022',
  },
  cardLabel: {
    fontSize: 13,
    opacity: 0.6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  stat: {
    fontSize: 22,
    fontWeight: '600',
  },
});
