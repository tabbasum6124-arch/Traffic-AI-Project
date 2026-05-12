import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { fetchAnalytics } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

const AnalyticsScreen = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await fetchAnalytics();
      if (response.status === 'success') {
        setAnalytics(response.graphs);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      }
    } catch (err) {
      console.log('Error loading analytics', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#181926', '#12121D']} style={styles.header}>
        <Text style={styles.headerTitle}>Traffic Analytics</Text>
        <Text style={styles.headerSubtitle}>Historical data & trends</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00E676" />
            <Text style={styles.loadingText}>Generating Insights...</Text>
          </View>
        ) : analytics ? (
          <Animated.View style={[styles.graphsContainer, { opacity: fadeAnim }]}>
            
            <View style={styles.glassCard}>
              <View style={styles.cardHeader}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(0, 230, 118, 0.15)' }]}>
                  <Ionicons name="time" size={20} color="#00E676" />
                </View>
                <Text style={styles.graphTitle}>Hourly Trend</Text>
              </View>
              <Image source={{ uri: analytics.hourly_trend_base64 }} style={styles.graphImage} resizeMode="contain" />
            </View>
            
            <View style={styles.glassCard}>
              <View style={styles.cardHeader}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 152, 0, 0.15)' }]}>
                  <Ionicons name="calendar" size={20} color="#FF9800" />
                </View>
                <Text style={styles.graphTitle}>Daily Trend</Text>
              </View>
              <Image source={{ uri: analytics.daily_trend_base64 }} style={styles.graphImage} resizeMode="contain" />
            </View>

          </Animated.View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="analytics-outline" size={40} color="#A0A0A0" />
            </View>
            <Text style={styles.emptyStateTitle}>No Insights Yet</Text>
            <Text style={styles.emptyStateText}>Scan some traffic first to generate historical data and trends.</Text>
          </View>
        )}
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
  
  loadingContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  loadingText: { color: '#00E676', marginTop: 15, fontSize: 16, fontWeight: '600' },
  
  graphsContainer: { width: '100%' },
  
  glassCard: {
    backgroundColor: 'rgba(30, 30, 44, 0.6)',
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    paddingBottom: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  graphTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    color: '#FFF',
  },
  graphImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
  },
  
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 80 },
  emptyIconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(30,30,44,0.6)', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  emptyStateTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginBottom: 10 },
  emptyStateText: { fontSize: 15, color: '#A0A0A0', textAlign: 'center', paddingHorizontal: 30, lineHeight: 24 },
});

export default AnalyticsScreen;
