import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import ScreenHeader from '../components/ScreenHeader';
import Countdown from '../components/Countdown';
import { loadData, KEYS } from '../utils/storage';
import COLORS from '../utils/colors';

const HomeScreen = () => {
  const [totalHours, setTotalHours] = useState(0);
  const [todayHours, setTodayHours] = useState(0);
  const [weekHours, setWeekHours] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    const calculateStats = async () => {
      try {
        const logs = await loadData(KEYS.LOGS) || [];
        if (!Array.isArray(logs)) return;
        
        const total = logs.reduce((sum, log) => sum + (log?.hours || 0), 0);
        
        const selectedDateStr = moment(selectedDate).format('YYYY-MM-DD');
        const todayLogs = logs.filter(log => log && log.date === selectedDateStr);
        const todayTotal = todayLogs.reduce((sum, log) => sum + (log?.hours || 0), 0);
        
        const oneWeekAgo = new Date(selectedDate);
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const weekLogs = logs.filter(log => log && log.date && new Date(log.date) >= oneWeekAgo && new Date(log.date) <= selectedDate);
        const weekTotal = weekLogs.reduce((sum, log) => sum + (log?.hours || 0), 0);
        
        setTotalHours(total);
        setTodayHours(todayTotal);
        setWeekHours(weekTotal);
      } catch (error) {
        console.error('Error calculating stats:', error);
      }
    };
    
    const unsubscribe = setInterval(calculateStats, 1000);
    calculateStats();
    
    return () => clearInterval(unsubscribe);
  }, [selectedDate]);

  return (
    <View style={styles.container}>
      <ScreenHeader 
        title="StudyStats" 
        subtitle="Let's crush your study goals today"
      />
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
        {/* Date Selector */}
        <View style={styles.dateSelector}>
          <TouchableOpacity 
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Icon name="calendar" size={20} color={COLORS.primary} />
            <Text style={styles.dateText}>
              {moment(selectedDate).format('MMMM DD, YYYY')}
            </Text>
            <Icon name="chevron-down" size={18} color={COLORS.textLight} />
          </TouchableOpacity>
          {/* <TouchableOpacity 
            style={styles.resetButton}
            onPress={() => setSelectedDate(new Date())}
          >
            <Icon name="refresh" size={20} color={COLORS.white} />
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity> */}
        </View>

        <DatePicker
          modal
          open={showDatePicker}
          date={selectedDate}
          mode="date"
          onConfirm={(date) => {
            setShowDatePicker(false);
            setSelectedDate(date);
          }}
          onCancel={() => {
            setShowDatePicker(false);
          }}
        />

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: COLORS.primary + '20' }]}>
              <Icon name="today-outline" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.statValue}>{todayHours.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Hours on Selected Day</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: COLORS.accent + '20' }]}>
              <Icon name="calendar-outline" size={24} color={COLORS.accent} />
            </View>
            <Text style={styles.statValue}>{weekHours.toFixed(1)}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: COLORS.info + '20' }]}>
              <Icon name="trophy-outline" size={24} color={COLORS.info} />
            </View>
            <Text style={styles.statValue}>{totalHours.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Total Hours</Text>
          </View>
        </View>

        <Countdown />

        <View style={styles.motivationCard}>
          <View style={styles.motivationContent}>
            <Icon name="bulb" size={32} color={COLORS.white} />
            <Text style={styles.motivationText}>
              "Success is the sum of small efforts repeated day in and day out."
            </Text>
          </View>
        </View>
      </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.secondary,
    opacity: 0.9,
  },
  content: {
    padding: 16,
    marginTop: -10,
  },
  dateSelector: {
    flexDirection: 'row',
    marginVertical: 16,
    gap: 12,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    elevation: 3,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dateText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '600',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 6,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  resetButtonText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  motivationCard: {
    marginTop: 16,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    elevation: 4,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  motivationContent: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  motivationText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.white,
    fontWeight: '600',
    fontStyle: 'italic',
    lineHeight: 22,
  },
});

export default HomeScreen;