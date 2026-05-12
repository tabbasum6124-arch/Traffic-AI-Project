import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, ScrollView, Alert, Animated, ImageBackground } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import StatCard from '../components/StatCard';
import { uploadTrafficSource } from '../services/api';
import { getTrafficColor } from '../theme/colors';

const HomeScreen = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [greeting, setGreeting] = useState('');
  const [currentDate, setCurrentDate] = useState('');

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Set dynamic greeting and date
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('en-US', options));

    // Pulse animation for the central scan button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: false }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (data) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 6, useNativeDriver: true })
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
    }
  }, [data]);

  const handleMediaAction = async (type) => {
    try {
      let permissionResult;
      if (type === 'camera') {
        permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      } else {
        permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      }

      if (permissionResult.granted === false) {
        Alert.alert("Permission Required", `Access to ${type} is required!`);
        return;
      }

      let pickerResult;
      if (type === 'camera') {
        pickerResult = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: false,
          quality: 0.1, // Lowest quality to prevent out-of-memory app restart
          base64: false, // Don't load image into memory
        });
      } else {
        pickerResult = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.All,
          allowsEditing: false,
          quality: 0.8,
        });
      }

      if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
        processUpload(pickerResult.assets[0]);
      }
    } catch (err) {
      Alert.alert("Error", `Could not open ${type}.`);
    }
  };

  const processUpload = async (asset) => {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const fileUri = asset.uri;
      const mimeType = asset.type === 'video' ? 'video/mp4' : 'image/jpeg';
      const fileName = asset.fileName || (asset.type === 'video' ? 'upload.mp4' : 'upload.jpg');
      
      const response = await uploadTrafficSource(fileUri, mimeType, fileName);
      if (response.status === 'success') {
        if (response.current && response.current.error) {
          setError(response.current.error);
        } else {
          setData(response);
        }
      } else {
        setError(response.message || 'Error processing file');
      }
    } catch (err) {
      setError('Upload failed. Check server connection.');
    } finally {
      setLoading(false);
    }
  };

  const getVehicleIcon = (type) => {
    switch(type) {
      case 'car': return 'car-side';
      case 'motorcycle': return 'motorbike';
      case 'bus': return 'bus';
      case 'truck': return 'truck';
      default: return 'car-side';
    }
  };

  return (
    <View style={styles.container}>
      {/* Dynamic Header */}
      <LinearGradient colors={['#181926', '#12121D']} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerDate}>{currentDate}</Text>
            <View style={styles.greetingRow}>
              <Text style={styles.headerGreeting}>{greeting}</Text>
              <Text style={styles.wavingHand}>👋</Text>
            </View>
          </View>
          <View style={styles.statusIndicator}>
            <View style={styles.statusDot}></View>
            <Text style={styles.statusText}>System Live</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Error State */}
        {error && (
          <View style={styles.glassErrorBox}>
            <Ionicons name="warning" size={24} color="#FF5252" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00E676" />
            <Text style={styles.loadingText}>Analyzing Traffic Flow...</Text>
          </View>
        )}

        {/* Empty State / Call to Action */}
        {!data && !loading && !error && (
          <View style={styles.emptyState}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <LinearGradient colors={['rgba(0, 230, 118, 0.15)', 'rgba(0, 200, 83, 0.05)']} style={styles.scanCircleOuter}>
                <TouchableOpacity style={styles.scanCircleInner} onPress={() => handleMediaAction('camera')} activeOpacity={0.8}>
                  <LinearGradient colors={['#00E676', '#00C853']} style={styles.scanButtonGradient}>
                    <Ionicons name="scan" size={45} color="#FFF" />
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>
            <Text style={styles.emptyStateTitle}>Scan Traffic</Text>
            <Text style={styles.emptyStateText}>Tap the scanner to capture live traffic, or use the gallery option below to upload footage.</Text>
            
            <TouchableOpacity style={styles.galleryButton} onPress={() => handleMediaAction('gallery')} activeOpacity={0.8}>
              <Ionicons name="images-outline" size={20} color="#00E676" />
              <Text style={styles.galleryButtonText}>Upload from Gallery</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Analysis Results */}
        {data && !loading && !data.current?.error && (
          <Animated.View style={[styles.resultsContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Real-time Analysis</Text>
              <TouchableOpacity onPress={() => setData(null)} style={styles.resetButton}>
                <Ionicons name="refresh" size={16} color="#00E676" />
                <Text style={styles.resetText}>New Scan</Text>
              </TouchableOpacity>
            </View>

            {/* Main Stat Card */}
            <StatCard 
              title="Current Traffic Level" 
              value={data.current.traffic_level} 
              icon="🚥" 
              color={getTrafficColor(data.current.traffic_level)}
              highlight={true}
            />

            <View style={styles.rowCards}>
              <View style={[styles.glassCard, styles.halfCardWrapper]}>
                <StatCard 
                  title="Vehicles" 
                  value={data.current.vehicle_count} 
                  icon="🚙" 
                  color="#4FC3F7"
                  compact={true}
                />
              </View>
              <View style={[styles.glassCard, styles.halfCardWrapper]}>
                <StatCard 
                  title={`Prediction (${data.prediction.input_time}:00)`} 
                  value={data.prediction.predicted_level} 
                  icon="🔮" 
                  color={getTrafficColor(data.prediction.predicted_level)}
                  compact={true}
                />
              </View>
            </View>

            {/* Glassmorphism AI Suggestion */}
            {data.suggestion && (
              <LinearGradient colors={['rgba(0, 230, 118, 0.1)', 'rgba(0, 230, 118, 0.02)']} style={styles.glassSuggestionBox}>
                <View style={styles.suggestionHeader}>
                  <MaterialCommunityIcons name="robot-outline" size={22} color="#00E676" />
                  <Text style={styles.suggestionTitle}>AI Insight</Text>
                </View>
                <Text style={styles.suggestionText}>{data.suggestion}</Text>
              </LinearGradient>
            )}

            {/* Glassmorphism Vehicle Breakdown */}
            <View style={styles.glassBreakdownBox}>
               <Text style={styles.breakdownTitle}>Vehicle Breakdown</Text>
               <View style={styles.breakdownRow}>
                 {['car', 'motorcycle', 'bus', 'truck'].map((type) => (
                   <View style={styles.breakdownItem} key={type}>
                     <MaterialCommunityIcons name={getVehicleIcon(type)} size={28} color="#A0A0A0" style={styles.breakdownIcon} />
                     <Text style={styles.breakdownCount}>{data.current.vehicle_breakdown[type]}</Text>
                     <Text style={styles.breakdownLabel}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
                   </View>
                 ))}
               </View>
            </View>

          </Animated.View>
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
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerDate: { fontSize: 13, color: '#A0A0A0', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 5 },
  greetingRow: { flexDirection: 'row', alignItems: 'center' },
  headerGreeting: { fontSize: 28, fontWeight: '800', color: '#FFF', letterSpacing: 0.5 },
  wavingHand: { fontSize: 24, marginLeft: 8 },
  statusIndicator: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,230,118,0.15)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(0,230,118,0.3)'
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00E676', marginRight: 6 },
  statusText: { color: '#00E676', fontSize: 12, fontWeight: 'bold' },
  scrollContent: { padding: 20, paddingBottom: 130 },
  
  // Empty State Redesign
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  scanCircleOuter: { width: 220, height: 220, borderRadius: 110, justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  scanCircleInner: { width: 140, height: 140, borderRadius: 70, elevation: 15, shadowColor: '#00E676', shadowOffset: {width: 0, height: 8}, shadowOpacity: 0.4, shadowRadius: 15 },
  scanButtonGradient: { width: '100%', height: '100%', borderRadius: 70, justifyContent: 'center', alignItems: 'center' },
  emptyStateTitle: { fontSize: 26, fontWeight: 'bold', color: '#FFF', marginBottom: 12 },
  emptyStateText: { fontSize: 15, color: '#A0A0A0', textAlign: 'center', paddingHorizontal: 30, lineHeight: 24, marginBottom: 30 },
  galleryButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 230, 118, 0.1)',
    paddingVertical: 14, paddingHorizontal: 24, borderRadius: 25, borderWidth: 1, borderColor: 'rgba(0, 230, 118, 0.3)'
  },
  galleryButtonText: { color: '#00E676', fontSize: 16, fontWeight: '600', marginLeft: 10 },

  loadingContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  loadingText: { color: '#00E676', marginTop: 20, fontSize: 16, fontWeight: '600', letterSpacing: 1 },
  
  glassErrorBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 82, 82, 0.1)',
    padding: 15, borderRadius: 15, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255, 82, 82, 0.25)',
  },
  errorText: { color: '#FF5252', marginLeft: 12, flex: 1, fontWeight: '500' },
  
  // Results UI (Glassmorphism)
  resultsContainer: { width: '100%' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, marginTop: 5 },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  resetButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 230, 118, 0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  resetText: { color: '#00E676', fontSize: 12, fontWeight: 'bold', marginLeft: 5 },
  
  glassCard: {
    backgroundColor: 'rgba(30, 30, 44, 0.6)', borderRadius: 20, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  glassCardInner: { padding: 5 },
  rowCards: { flexDirection: 'row', justifyContent: 'space-between' },
  halfCardWrapper: { width: '48%', padding: 5 },
  
  glassSuggestionBox: {
    marginTop: 5, padding: 20, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(0, 230, 118, 0.2)', borderLeftWidth: 4, borderLeftColor: '#00E676',
  },
  suggestionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  suggestionTitle: { fontWeight: 'bold', fontSize: 16, color: '#00E676', marginLeft: 8 },
  suggestionText: { color: '#E0E0E0', fontSize: 15, lineHeight: 24 },
  
  glassBreakdownBox: {
    marginTop: 15, padding: 20, backgroundColor: 'rgba(30, 30, 44, 0.6)', borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  breakdownTitle: { fontWeight: 'bold', fontSize: 17, marginBottom: 15, color: '#FFF' },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between' },
  breakdownItem: { alignItems: 'center', backgroundColor: 'rgba(15, 15, 20, 0.8)', paddingVertical: 15, paddingHorizontal: 10, borderRadius: 15, width: '23%', borderWidth: 1, borderColor: 'rgba(255,255,255,0.03)' },
  breakdownIcon: { marginBottom: 8 },
  breakdownCount: { color: '#FFF', fontWeight: 'bold', fontSize: 18, marginBottom: 2 },
  breakdownLabel: { color: '#A0A0A0', fontSize: 10, textTransform: 'uppercase' },
});

export default HomeScreen;
