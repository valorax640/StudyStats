import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import ScreenHeader from '../components/ScreenHeader';
import ProgressChart from '../components/ProgressChart';
import { loadData, KEYS } from '../utils/storage';
import COLORS from '../utils/colors';

const ProgressScreen = () => {
  const [logs, setLogs] = useState([]);

  const loadLogs = async () => {
    const savedLogs = await loadData(KEYS.LOGS) || [];
    setLogs(savedLogs);
  };

  useEffect(() => {
    loadLogs();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadLogs();
    }, [])
  );

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Your Progress"
        subtitle="Track your study journey"
        iconName="stats-chart"
      />
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <ProgressChart logs={logs} type="weekly" />
          <ProgressChart logs={logs} type="monthly" />

          {logs.length === 0 && (
            <View style={styles.emptyState}>
              <Icon name="clipboard-outline" size={80} color={COLORS.secondary} />
              <Text style={styles.emptyTitle}>No Study Logs Yet</Text>
              <Text style={styles.emptyText}>
                Start logging your study sessions to see your progress here!
              </Text>
            </View>
          )}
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.secondary,
    opacity: 0.9,
    marginTop: 4,
  },
  content: {
    paddingBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    elevation: 4,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default ProgressScreen;