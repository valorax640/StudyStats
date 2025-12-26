import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import COLORS from '../utils/colors';

const ChapterItem = ({ chapter, hours = 0, index = 0, onEdit, onDelete }) => {
  if (!chapter) return null;
  
  const isEven = index % 2 === 0;
  const safeHours = typeof hours === 'number' ? hours : 0;
  
  return (
    <View style={[styles.container, isEven && styles.containerEven]}>
      <View style={styles.iconContainer}>
        <Icon 
          name="document-text" 
          size={20} 
          color={isEven ? COLORS.primary : COLORS.accent} 
        />
      </View>
      <Text style={styles.name} numberOfLines={2}>{chapter}</Text>
      <View style={[styles.badge, isEven ? styles.badgePrimary : styles.badgeAccent]}>
        <Icon 
          name="time" 
          size={14} 
          color={isEven ? COLORS.primary : COLORS.accent} 
        />
        <Text style={[styles.hours, isEven ? styles.hoursPrimary : styles.hoursAccent]}>
          {safeHours.toFixed(1)}h
        </Text>
      </View>
      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => onEdit && onEdit()}
        >
          <Icon name="pencil" size={16} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => onDelete && onDelete()}
        >
          <Icon name="trash" size={16} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flexDirection: 'row', 
    alignItems: 'center',
    padding: 16, 
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.accent,
    elevation: 1,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  containerEven: {
    borderLeftColor: COLORS.primary,
  },
  iconContainer: {
    marginRight: 12,
  },
  name: { 
    flex: 1,
    fontSize: 15, 
    color: COLORS.text,
    fontWeight: '500',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  badgePrimary: {
    backgroundColor: COLORS.primary + '15',
  },
  badgeAccent: {
    backgroundColor: COLORS.accent + '15',
  },
  hours: { 
    fontSize: 13,
    fontWeight: 'bold',
  },
  hoursPrimary: {
    color: COLORS.primary,
  },
  hoursAccent: {
    color: COLORS.accent,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.secondary + '30',
  },
});

export default ChapterItem;