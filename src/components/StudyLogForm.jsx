import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Keyboard } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import DatePicker from 'react-native-date-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import moment from 'moment';
import { saveData, loadData, KEYS } from '../utils/storage';
import COLORS from '../utils/colors';

const StudyLogForm = ({ subjects, selectedSubject, onLogAdded }) => {
  const [chapter, setChapter] = useState('');
  const [hours, setHours] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [showChapterInput, setShowChapterInput] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleAddChapter = async () => {
    if (chapter.trim() && selectedSubject) {
      const currentSubjects = Array.isArray(subjects) ? subjects : [];
      const subjectIndex = currentSubjects.findIndex(s => s && s.name === selectedSubject);
      if (subjectIndex !== -1) {
        const updatedSubjects = [...currentSubjects];
        if (!Array.isArray(updatedSubjects[subjectIndex].chapters)) {
          updatedSubjects[subjectIndex].chapters = [];
        }
        updatedSubjects[subjectIndex].chapters = [...updatedSubjects[subjectIndex].chapters, chapter.trim()];
        await saveData(KEYS.SUBJECTS, updatedSubjects);
        if (onLogAdded) onLogAdded();
        setChapter('');
        setShowChapterInput(false);
        Keyboard.dismiss();
      }
    }
  };

  const handleAddLog = async () => {
    if (selectedChapter && hours && selectedSubject) {
      const hoursNum = parseFloat(hours);
      if (hoursNum > 0 && hoursNum <= 24) {
        const log = {
          id: Date.now(),
          date: moment(selectedDate).format('YYYY-MM-DD'),
          subject: selectedSubject,
          chapter: selectedChapter,
          hours: hoursNum,
        };
        const currentLogs = await loadData(KEYS.LOGS) || [];
        await saveData(KEYS.LOGS, [...currentLogs, log]);
        if (onLogAdded) onLogAdded();
        setHours('');
        setSelectedChapter('');
        Keyboard.dismiss();
      }
    }
  };

  const currentChapters = Array.isArray(subjects) ? (subjects.find(s => s && s.name === selectedSubject)?.chapters || []) : [];
  const chapterItems = currentChapters.map((ch, index) => ({
    label: ch,
    value: ch,
  }));

  return (
    <View style={styles.container}>
      {/* <View style={styles.header}>
        <Icon name="create-outline" size={24} color={COLORS.primary} />
        <Text style={styles.title}>Log Your Study</Text>
      </View> */}

      {/* Add Chapter Section */}
      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.sectionHeaderButton, showChapterInput && { marginBottom: 12 }]}
          onPress={() => setShowChapterInput(!showChapterInput)}
        >
          <Text style={styles.sectionLabel}>Add New Chapter</Text>
          <Icon
            name={showChapterInput ? "remove-circle" : "add-circle"}
            size={20}
            color={COLORS.accent}
          />
        </TouchableOpacity>

        {showChapterInput && (
          <View style={styles.inputGroup}>
            <View style={styles.inputContainer}>
              <Icon name="book-outline" size={18} color={COLORS.textLight} />
              <TextInput
                style={styles.input}
                placeholder="Chapter name..."
                placeholderTextColor={COLORS.textLight}
                value={chapter}
                onChangeText={setChapter}
                onSubmitEditing={handleAddChapter}
              />
            </View>
            <TouchableOpacity
              style={[styles.addButton, !chapter.trim() && styles.addButtonDisabled]}
              onPress={handleAddChapter}
              disabled={!chapter.trim()}
            >
              <Icon name="checkmark-circle" size={20} color={COLORS.white} />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Log Study Section */}
      <View style={styles.section}>
        {/* <View style={styles.sectionHeaderStatic}>
          <Icon name="time-outline" size={20} color={COLORS.primary} />
          <Text style={styles.sectionLabel}>Log Study Time</Text>
        </View> */}

        {/* Date Picker */}
        <TouchableOpacity
          style={styles.datePickerButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Icon name="calendar-outline" size={18} color={COLORS.primary} />
          <Text style={styles.datePickerText}>
            {moment(selectedDate).format('MMMM DD, YYYY')}
          </Text>
          <Icon name="chevron-down" size={18} color={COLORS.textLight} />
        </TouchableOpacity>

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

        {/* Chapter Dropdown */}
        <View style={styles.dropdownWrapper}>
          <DropDownPicker
            open={open}
            value={selectedChapter}
            items={chapterItems}
            setOpen={setOpen}
            setValue={setSelectedChapter}
            placeholder="Select Chapter..."
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownContainer}
            placeholderStyle={styles.dropdownPlaceholder}
            textStyle={styles.dropdownText}
            listItemLabelStyle={styles.dropdownItemLabel}
            selectedItemLabelStyle={styles.dropdownSelectedLabel}
            arrowIconStyle={styles.dropdownArrow}
            tickIconStyle={styles.dropdownTick}
            zIndex={3000}
            zIndexInverse={1000}
          />
        </View>

        <View style={styles.inputGroup}>
          <View style={styles.inputContainer}>
            <Icon name="timer-outline" size={18} color={COLORS.textLight} />
            <TextInput
              style={styles.input}
              placeholder="Hours studied (e.g., 2.5)..."
              placeholderTextColor={COLORS.textLight}
              value={hours}
              onChangeText={setHours}
              keyboardType="decimal-pad"
              onSubmitEditing={handleAddLog}
            />
          </View>

          <TouchableOpacity
            style={[styles.logButton, (!selectedChapter || !hours) && styles.logButtonDisabled]}
            onPress={handleAddLog}
            disabled={!selectedChapter || !hours}
          >
            <Icon name="checkmark-done-circle" size={22} color={COLORS.white} />
            <Text style={styles.logButtonText}>Log Study Time</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 16,
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 20,

  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    borderRadius: 12,
  },
  sectionHeaderStatic: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  inputGroup: {
    gap: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  datePickerText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '500',
  },
  dropdownWrapper: {
    marginBottom: 12,
    zIndex: 3000,
  },
  dropdown: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 50,
  },
  dropdownContainer: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.border,
    borderRadius: 12,
    borderWidth: 1,
  },
  dropdownPlaceholder: {
    color: COLORS.textLight,
    fontSize: 15,
  },
  dropdownText: {
    color: COLORS.text,
    fontSize: 15,
  },
  dropdownItemLabel: {
    color: COLORS.text,
    fontSize: 15,
  },
  dropdownSelectedLabel: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  dropdownArrow: {
    tintColor: COLORS.textLight,
  },
  dropdownTick: {
    tintColor: COLORS.primary,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingLeft: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pickerIcon: {
    marginRight: 8,
  },
  picker: {
    flex: 1,
    height: 50,
  },
  addButton: {
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    gap: 6,
  },
  addButtonDisabled: {
    backgroundColor: COLORS.textLight,
    opacity: 0.5,
  },
  addButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  logButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  logButtonDisabled: {
    backgroundColor: COLORS.textLight,
    opacity: 0.5,
  },
  logButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default StudyLogForm;