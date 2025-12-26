import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import Icon from 'react-native-vector-icons/Ionicons';
import moment from 'moment';
import COLORS from '../utils/colors';

const ProgressChart = ({ logs, type }) => { // type: 'weekly' or 'monthly'
  const [chartType, setChartType] = useState('bar'); // 'bar' or 'line'
  if (!logs || logs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="bar-chart-outline" size={60} color={COLORS.secondary} />
        <Text style={styles.emptyText}>{type === 'weekly' ? 'No study data for this week' : 'No study data for this month'}</Text>
      </View>
    );
  }

  let labels = [];
  let barData = [];

  if (type === 'weekly') {
    const startOfWeek = moment().startOf('week');
    labels = Array.from({ length: 7 }, (_, i) => startOfWeek.clone().add(i, 'days').format('ddd'));
    const data = labels.map((_, i) => {
      const day = startOfWeek.clone().add(i, 'days').format('YYYY-MM-DD');
      return logs.filter(log => log && log.date === day).reduce((sum, log) => sum + (log?.hours || 0), 0);
    });
    barData = data.map((value, index) => ({
      value: value,
      label: labels[index],
      frontColor: COLORS.primary,
      dataPointText: value > 0 ? `${value.toFixed(1)}h` : '',
    }));
  } else if (type === 'monthly') {
    const startOfMonth = moment().startOf('month');
    const daysInMonth = startOfMonth.daysInMonth();
    labels = Array.from({ length: Math.ceil(daysInMonth / 7) }, (_, i) => `W${i + 1}`);
    const data = labels.map((_, i) => {
      let weekSum = 0;
      for (let j = 0; j < 7; j++) {
        const dayIndex = i * 7 + j;
        if (dayIndex >= daysInMonth) break;
        const day = startOfMonth.clone().add(dayIndex, 'days').format('YYYY-MM-DD');
        weekSum += logs.filter(log => log && log.date === day).reduce((sum, log) => sum + (log?.hours || 0), 0);
      }
      return weekSum;
    });
    barData = data.map((value, index) => ({
      value: value,
      label: labels[index],
      frontColor: COLORS.primary,
      dataPointText: value > 0 ? `${value.toFixed(1)}h` : '',
    }));
  }

  const maxValue = Math.max(...barData.map(item => item.value));
  const totalHours = barData.reduce((sum, item) => sum + item.value, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Icon 
            name={type === 'weekly' ? 'calendar' : 'calendar-outline'} 
            size={24} 
            color={COLORS.primary} 
          />
          <Text style={styles.title}>
            {type === 'weekly' ? 'This Week' : 'This Month'}
          </Text>
        </View>
        <View style={styles.statsContainer}>
          <Text style={styles.totalHours}>{totalHours.toFixed(1)}h</Text>
          <Text style={styles.statsLabel}>Total</Text>
        </View>
      </View>
      
      <View style={styles.chartContainer}>
          <BarChart
            data={barData.length > 0 ? barData : [{ value: 0, label: '', frontColor: COLORS.primary }]}
            width={280}
            height={200}
            barWidth={type === 'weekly' ? 25 : 35}
            spacing={type === 'weekly' ? 12 : 15}
            noOfSections={4}
            barBorderRadius={4}
            frontColor={COLORS.primary}
            yAxisThickness={0}
            xAxisThickness={1}
            xAxisColor={COLORS.border}
            yAxisTextStyle={{ color: COLORS.textLight, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: COLORS.text, fontSize: 11, fontWeight: '600' }}
            showGradient
            gradientColor={COLORS.primaryLight}
            hideRules
            isAnimated
            animationDuration={500}
            showValuesAsTopLabel
            topLabelTextStyle={{ fontSize: 10, color: COLORS.primary, fontWeight: 'bold' }}
            disableScroll={true}
            initialSpacing={type === 'weekly' ? 18 : 20}
            endSpacing={0}
            xAxisLabelWidth={type === 'weekly' ? 37 : 50}
          />
      </View>
      
      {maxValue > 0 && (
        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <Icon name="trending-up" size={16} color={COLORS.accent} />
            <Text style={styles.footerText}>Peak: {maxValue.toFixed(1)}h</Text>
          </View>
          <View style={styles.footerItem}>
            <Icon name="analytics" size={16} color={COLORS.info} />
            <Text style={styles.footerText}>Avg: {(totalHours / barData.length).toFixed(1)}h</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    margin: 16,
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    // elevation: 4,
    // shadowColor: COLORS.cardShadow,
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: { 
    fontSize: 20, 
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statsContainer: {
    alignItems: 'flex-end',
  },
  totalHours: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statsLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  emptyContainer: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 40,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    alignItems: 'center',
    // elevation: 4,
    // shadowColor: COLORS.cardShadow,
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginTop: 12,
  },
});

export default ProgressChart;