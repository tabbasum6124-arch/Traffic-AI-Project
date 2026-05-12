import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const SettingsScreen = () => {
  return (
    <View style={styles.container}>
      <LinearGradient colors={['#181926', '#12121D']} style={styles.header}>
        <Text style={styles.headerTitle}>System Settings</Text>
        <Text style={styles.headerSubtitle}>App configuration & status</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* System Status Section */}
        <Text style={styles.sectionTitle}>System Status</Text>
        
        <View style={styles.glassCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(0, 230, 118, 0.15)' }]}>
                <MaterialCommunityIcons name="brain" size={22} color="#00E676" />
              </View>
              <Text style={styles.settingText}>YOLOv8 AI Model</Text>
            </View>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Active</Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(79, 195, 247, 0.15)' }]}>
                <Ionicons name="server" size={22} color="#4FC3F7" />
              </View>
              <Text style={styles.settingText}>Backend API</Text>
            </View>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Connected</Text>
            </View>
          </View>

          <View style={styles.divider} />
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 152, 0, 0.15)' }]}>
                <MaterialCommunityIcons name="database" size={22} color="#FF9800" />
              </View>
              <Text style={styles.settingText}>SQLite Database</Text>
            </View>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Online</Text>
            </View>
          </View>
        </View>

        {/* About Section */}
        <Text style={styles.sectionTitle}>About App</Text>
        
        <View style={styles.glassCard}>
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 255, 255, 0.05)' }]}>
                <Ionicons name="information-circle" size={22} color="#E0E0E0" />
              </View>
              <Text style={styles.settingText}>Version</Text>
            </View>
            <Text style={styles.valueText}>1.0.0</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 255, 255, 0.05)' }]}>
                <Ionicons name="code-slash" size={22} color="#E0E0E0" />
              </View>
              <Text style={styles.settingText}>Developer</Text>
            </View>
            <Text style={styles.valueText}>Traffic AI Team</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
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
  
  scrollContent: { padding: 20, paddingBottom: 130 },
  
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#6A6A8A', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 10, marginBottom: 15, marginLeft: 5 },
  
  glassCard: {
    backgroundColor: 'rgba(30, 30, 44, 0.6)',
    borderRadius: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 5,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  settingText: {
    fontSize: 16,
    color: '#E0E0E0',
    fontWeight: '500',
  },
  valueText: {
    fontSize: 15,
    color: '#A0A0A0',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginLeft: 73, // Aligns with text
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00E676',
    marginRight: 5,
  },
  statusText: {
    color: '#00E676',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default SettingsScreen;
