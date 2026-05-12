import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const StatCard = ({ title, value, icon, color = '#00E676', highlight = false, compact = false }) => {
  return (
    <View style={[styles.card, highlight && { shadowColor: color, shadowOpacity: 0.5, elevation: 10 }]}>
      <LinearGradient
        colors={compact ? ['transparent', 'transparent'] : ['#1E1E2C', '#161622']}
        style={[
          styles.gradient, 
          highlight && { borderColor: color, borderWidth: 1 },
          compact && { padding: 12 }
        ]}
      >
        <Text style={[styles.icon, compact && { fontSize: 28, marginRight: 10 }]}>{icon}</Text>
        <View style={styles.textContainer}>
          <Text 
            style={[styles.title, compact && { fontSize: 12, marginBottom: 4, letterSpacing: 0.5 }]} 
            numberOfLines={compact ? 2 : 1} 
            adjustsFontSizeToFit 
            minimumFontScale={0.7}
          >
            {title}
          </Text>
          <Text 
            style={[styles.value, { color: color }, compact && { fontSize: 22 }]} 
            numberOfLines={1} 
            adjustsFontSizeToFit
          >
            {value}
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 10,
    width: '100%',
    backgroundColor: 'transparent',
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
  },
  icon: {
    fontSize: 38,
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    color: '#A0A0A0',
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  value: {
    fontSize: 26,
    fontWeight: 'bold',
  },
});

export default StatCard;
