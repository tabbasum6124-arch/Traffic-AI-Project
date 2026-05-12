export const COLORS = {
  primary: '#2196F3', // Blue
  background: '#F5F5F5',
  cardBackground: '#FFFFFF',
  textMain: '#333333',
  textSecondary: '#666666',
  
  // Traffic Level Colors
  trafficLow: '#4CAF50',    // Green
  trafficMedium: '#FFC107', // Yellow
  trafficHigh: '#F44336',   // Red
  trafficUnknown: '#9E9E9E' // Grey
};

export const getTrafficColor = (level) => {
  if (!level) return COLORS.trafficUnknown;
  
  const formattedLevel = level.toUpperCase();
  if (formattedLevel === 'LOW') return COLORS.trafficLow;
  if (formattedLevel === 'MEDIUM') return COLORS.trafficMedium;
  if (formattedLevel === 'HIGH') return COLORS.trafficHigh;
  
  return COLORS.trafficUnknown;
};
