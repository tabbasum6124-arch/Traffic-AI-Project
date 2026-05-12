import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { getTrafficColor } from '../theme/colors';

// Mock data since the backend doesn't have a dedicated fetch history endpoint yet
const MOCK_HISTORY = [
  { id: '1', time: '10:30 AM', date: 'Oct 24', level: 'High', vehicles: 45 },
  { id: '2', time: '09:15 AM', date: 'Oct 24', level: 'Medium', vehicles: 25 },
  { id: '3', time: '08:00 AM', date: 'Oct 24', level: 'Low', vehicles: 12 },
  { id: '4', time: '05:45 PM', date: 'Oct 23', level: 'High', vehicles: 52 },
  { id: '5', time: '02:30 PM', date: 'Oct 23', level: 'Medium', vehicles: 20 },
];

const HistoryScreen = () => {
  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.glassCard} activeOpacity={0.8}>
      <View style={styles.historyLeft}>
        <View style={styles.dateBox}>
          <Text style={styles.timeText}>{item.time}</Text>
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
        <View style={styles.detailsBox}>
          <View style={styles.vehicleRow}>
            <MaterialCommunityIcons name="car-multiple" size={18} color="#4FC3F7" />
            <Text style={styles.vehiclesText}>{item.vehicles} Detected</Text>
          </View>
          <View style={[styles.levelBadge, { backgroundColor: `${getTrafficColor(item.level)}30`, borderColor: getTrafficColor(item.level) }]}>
            <View style={[styles.levelDot, { backgroundColor: getTrafficColor(item.level) }]} />
            <Text style={[styles.levelText, { color: getTrafficColor(item.level) }]}>{item.level} Traffic</Text>
          </View>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#6A6A8A" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#181926', '#12121D']} style={styles.header}>
        <Text style={styles.headerTitle}>Recent Scans</Text>
        <Text style={styles.headerSubtitle}>History of traffic detections</Text>
      </LinearGradient>

      <FlatList
        data={MOCK_HISTORY}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090E' },
  header: {
    paddingTop: 65,
    paddingBottom: 25,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    shadowColor: '#00E676',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF', letterSpacing: 0.5 },
  headerSubtitle: { fontSize: 14, color: '#A0A0A0', marginTop: 5, letterSpacing: 0.5 },
  
  listContent: { padding: 20, paddingBottom: 130 },
  
  glassCard: {
    backgroundColor: 'rgba(30, 30, 44, 0.6)',
    borderRadius: 20,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  historyLeft: { flexDirection: 'row', alignItems: 'center' },
  
  dateBox: {
    backgroundColor: 'rgba(15, 15, 20, 0.8)',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
  },
  timeText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  dateText: { color: '#A0A0A0', fontSize: 11, marginTop: 5, textTransform: 'uppercase' },
  
  detailsBox: { marginLeft: 15, justifyContent: 'center' },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  vehiclesText: { color: '#E0E0E0', fontSize: 15, fontWeight: '600', marginLeft: 6 },
  
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  levelDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  levelText: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
});

export default HistoryScreen;
