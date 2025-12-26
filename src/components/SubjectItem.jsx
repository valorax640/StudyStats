import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import COLORS from '../utils/colors';

const SubjectItem = ({ subject, onPress, onEdit, onDelete, totalHours = 0, index = 0 }) => {
  if (!subject || !subject.name) return null;
  
  const backgroundColors = [
    COLORS.primary,
    COLORS.accent,
    COLORS.info,
    '#F59E0B',
    '#EC4899',
  ];
  
  const backgroundColor = backgroundColors[index % backgroundColors.length];
  const safeHours = typeof totalHours === 'number' ? totalHours : 0;
  
  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor }]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Icon name="book" size={28} color={COLORS.white} />
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{subject.name}</Text>
        <View style={styles.hoursContainer}>
          <Icon name="time-outline" size={16} color={COLORS.white} />
          <Text style={styles.hours}>{safeHours.toFixed(1)} hours studied</Text>
        </View>
      </View>
      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={(e) => {
            e.stopPropagation();
            onEdit && onEdit();
          }}
        >
          <Icon name="pencil" size={20} color={COLORS.white} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={(e) => {
            e.stopPropagation();
            onDelete && onDelete();
          }}
        >
          <Icon name="trash" size={20} color={COLORS.white} />
        </TouchableOpacity>
        <Icon name="chevron-forward" size={24} color={COLORS.white} style={styles.arrow} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { 
    marginBottom: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    minHeight: 90,
    elevation: 5,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  content: {
    flex: 1,
  },
  name: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: COLORS.white,
    marginBottom: 6,
  },
  hoursContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hours: { 
    fontSize: 14, 
    color: COLORS.white,
    opacity: 0.9,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    opacity: 0.7,
    marginLeft: 4,
  },
});

export default SubjectItem;