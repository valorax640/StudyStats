import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { loadData, saveData, KEYS } from '../utils/storage';
import COLORS from '../utils/colors';

const Countdown = () => {
  const [examDate, setExamDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [countdown, setCountdown] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    const loadExamDate = async () => {
      const savedDate = await loadData(KEYS.EXAM_DATE);
      if (savedDate) {
        setExamDate(moment(savedDate));
        updateCountdown(moment(savedDate));
      }
    };
    loadExamDate();

    const interval = setInterval(() => {
      if (examDate) updateCountdown(examDate);
    }, 1000);

    return () => clearInterval(interval);
  }, [examDate]);

  const updateCountdown = (date) => {
    const now = moment();
    const diff = date.diff(now);
    if (diff > 0) {
      const duration = moment.duration(diff);
      setCountdown(
        `${duration.days()}d ${duration.hours()}h ${duration.minutes()}m ${duration.seconds()}s`
      );
    } else {
      setCountdown('Exam day has passed!');
    }
  };

  const handleSetDate = (date) => {
    const momentDate = moment(date);
    setExamDate(momentDate);
    saveData(KEYS.EXAM_DATE, momentDate.toISOString());
    setShowDatePicker(false);
  };

  const handleResetDate = async () => {
    setExamDate(null);
    await saveData(KEYS.EXAM_DATE, null);
    setCountdown('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Icon name="timer-outline" size={28} color={COLORS.white} />
          </View>
          <Text style={styles.title}>Exam Countdown</Text>
        </View>
        
        {examDate ? (
          <View style={styles.countdownContainer}>
            <Text style={styles.countdown}>{countdown}</Text>
            <Text style={styles.examDateText}>
              Exam Date: {examDate.format('MMM DD, YYYY')}
            </Text>
          </View>
        ) : (
          <Text style={styles.noDateText}>No exam date set yet</Text>
        )}

        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={styles.changeButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Icon name="calendar" size={18} color={COLORS.white} />
            <Text style={styles.changeButtonText}>
              {examDate ? 'Change Date' : 'Set Exam Date'}
            </Text>
          </TouchableOpacity>
          
          {examDate && (
            <TouchableOpacity 
              style={styles.resetButton}
              onPress={handleResetDate}
            >
              <Icon name="trash-outline" size={18} color={COLORS.white} />
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
          )}
        </View>

        <DatePicker
          modal
          open={showDatePicker}
          date={selectedDate}
          mode="date"
          minimumDate={new Date()}
          onConfirm={(date) => {
            handleSetDate(date);
          }}
          onCancel={() => {
            setShowDatePicker(false);
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    marginBottom: 20,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    elevation: 6,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    marginRight: 12,
  },
  title: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: COLORS.white,
  },
  countdownContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  countdown: { 
    fontSize: 32, 
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
    letterSpacing: 2,
  },
  examDateText: {
    fontSize: 14,
    color: COLORS.secondary,
    opacity: 0.9,
  },
  noDateText: {
    fontSize: 16,
    color: COLORS.secondary,
    textAlign: 'center',
    paddingVertical: 12,
    opacity: 0.9,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  changeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  changeButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 15,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
  },
  resetButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 15,
  },
});

export default Countdown;