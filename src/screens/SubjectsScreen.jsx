import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Keyboard, KeyboardAvoidingView, Platform, Alert, Modal } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import ScreenHeader from '../components/ScreenHeader';
import SubjectItem from '../components/SubjectItem';
import { loadData, saveData, KEYS } from '../utils/storage';
import COLORS from '../utils/colors';

const SubjectsScreen = () => {
  const [subjects, setSubjects] = useState([]);
  const [newSubject, setNewSubject] = useState('');
  const [logs, setLogs] = useState([]);
  const [editingSubject, setEditingSubject] = useState(null);
  const [editSubjectName, setEditSubjectName] = useState('');
  const navigation = useNavigation();

  const loadAllData = async () => {
    const savedSubjects = await loadData(KEYS.SUBJECTS) || [];
    const savedLogs = await loadData(KEYS.LOGS) || [];
    setSubjects(savedSubjects);
    setLogs(savedLogs);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadAllData();
    }, [])
  );

  const handleAddSubject = async () => {
    if (newSubject.trim()) {
      const updatedSubjects = [...subjects, { name: newSubject.trim(), chapters: [] }];
      setSubjects(updatedSubjects);
      await saveData(KEYS.SUBJECTS, updatedSubjects);
      setNewSubject('');
      Keyboard.dismiss();
    }
  };

  const handleEditSubject = (subject, index) => {
    setEditingSubject(index);
    setEditSubjectName(subject.name);
  };

  const handleSaveEdit = async () => {
    if (editSubjectName.trim() && editingSubject !== null) {
      const oldName = subjects[editingSubject].name;
      const updatedSubjects = [...subjects];
      updatedSubjects[editingSubject] = {
        ...updatedSubjects[editingSubject],
        name: editSubjectName.trim()
      };
      
      // Update logs with new subject name
      const updatedLogs = logs.map(log => 
        log.subject === oldName ? { ...log, subject: editSubjectName.trim() } : log
      );
      
      setSubjects(updatedSubjects);
      setLogs(updatedLogs);
      await saveData(KEYS.SUBJECTS, updatedSubjects);
      await saveData(KEYS.LOGS, updatedLogs);
      setEditingSubject(null);
      setEditSubjectName('');
    }
  };

  const handleDeleteSubject = (subject, index) => {
    Alert.alert(
      'Delete Subject',
      `Are you sure you want to delete "${subject.name}"? This will also delete all associated chapters and logs.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedSubjects = subjects.filter((_, i) => i !== index);
            const updatedLogs = logs.filter(log => log.subject !== subject.name);
            
            setSubjects(updatedSubjects);
            setLogs(updatedLogs);
            await saveData(KEYS.SUBJECTS, updatedSubjects);
            await saveData(KEYS.LOGS, updatedLogs);
          }
        }
      ]
    );
  };

  const getTotalHoursForSubject = (subjectName) => {
    if (!subjectName || !Array.isArray(logs)) return 0;
    return logs.filter(log => log && log.subject === subjectName).reduce((sum, log) => sum + (log.hours || 0), 0);
  };

  const renderSubject = ({ item, index }) => {
    if (!item || !item.name) return null;
    
    return (
      <SubjectItem
        subject={item}
        totalHours={getTotalHoursForSubject(item.name)}
        onPress={() => navigation.navigate('Chapters', { subject: item.name })}
        onEdit={() => handleEditSubject(item, index)}
        onDelete={() => handleDeleteSubject(item, index)}
        index={index}
      />
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <ScreenHeader 
        title="My Subjects" 
        subtitle="Manage your study subjects"
        iconName="book"
      />
      <View style={styles.contentContainer}>
        <View style={styles.addSection}>
        <View style={styles.inputContainer}>
          <Icon name="book-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Enter new subject name..."
            placeholderTextColor={COLORS.textLight}
            value={newSubject}
            onChangeText={setNewSubject}
            onSubmitEditing={handleAddSubject}
          />
        </View>
        <TouchableOpacity 
          style={[styles.addButton, !newSubject.trim() && styles.addButtonDisabled]} 
          onPress={handleAddSubject}
          disabled={!newSubject.trim()}
        >
          <Icon name="add-circle" size={24} color={COLORS.white} />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {subjects.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="library-outline" size={80} color={COLORS.secondary} />
          <Text style={styles.emptyTitle}>No Subjects Yet</Text>
          <Text style={styles.emptyText}>Add your first subject to start tracking your study progress</Text>
        </View>
      ) : (
        <FlatList
          data={subjects}
          renderItem={renderSubject}
          keyExtractor={(item, index) => item?.name || `subject-${index}`}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
      </View>

      {/* Edit Modal */}
      <Modal
        visible={editingSubject !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEditingSubject(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Subject</Text>
            <View style={styles.inputContainer}>
              <Icon name="book-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Subject name..."
                placeholderTextColor={COLORS.textLight}
                value={editSubjectName}
                onChangeText={setEditSubjectName}
                onSubmitEditing={handleSaveEdit}
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => {
                  setEditingSubject(null);
                  setEditSubjectName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]} 
                onPress={handleSaveEdit}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    flex: 1,
  },
  addSection: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    elevation: 2,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: { 
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: COLORS.text,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  addButtonDisabled: {
    backgroundColor: COLORS.textLight,
    opacity: 0.5,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  list: { 
    flex: 1,
  },
  listContent: {
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  cancelButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SubjectsScreen;