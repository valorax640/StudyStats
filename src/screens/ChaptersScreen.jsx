import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Alert, Modal, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ChapterItem from '../components/ChapterItem';
import StudyLogForm from '../components/StudyLogForm';
import { loadData, saveData, KEYS } from '../utils/storage';
import COLORS from '../utils/colors';

const ChaptersScreen = ({ route }) => {
  const { subject } = route?.params || {};
  const [subjects, setSubjects] = useState([]);
  const [logs, setLogs] = useState([]);
  const [editingChapter, setEditingChapter] = useState(null);
  const [editChapterName, setEditChapterName] = useState('');

  useEffect(() => {
    if (subject) {
      load();
    }
  }, [subject]);

  const load = async () => {
    const savedSubjects = await loadData(KEYS.SUBJECTS) || [];
    const savedLogs = await loadData(KEYS.LOGS) || [];
    setSubjects(savedSubjects);
    setLogs(savedLogs);
  };

  const handleEditChapter = (chapter, index) => {
    setEditingChapter(index);
    setEditChapterName(chapter);
  };

  const handleSaveEdit = async () => {
    if (editChapterName.trim() && editingChapter !== null) {
      const subjectIndex = subjects.findIndex(s => s && s.name === subject);
      if (subjectIndex !== -1) {
        const oldChapterName = subjects[subjectIndex].chapters[editingChapter];
        const updatedSubjects = [...subjects];
        updatedSubjects[subjectIndex].chapters[editingChapter] = editChapterName.trim();
        
        // Update logs with new chapter name
        const updatedLogs = logs.map(log =>
          log.subject === subject && log.chapter === oldChapterName
            ? { ...log, chapter: editChapterName.trim() }
            : log
        );
        
        setSubjects(updatedSubjects);
        setLogs(updatedLogs);
        await saveData(KEYS.SUBJECTS, updatedSubjects);
        await saveData(KEYS.LOGS, updatedLogs);
        setEditingChapter(null);
        setEditChapterName('');
      }
    }
  };

  const handleDeleteChapter = (chapter, index) => {
    Alert.alert(
      'Delete Chapter',
      `Are you sure you want to delete "${chapter}"? This will also delete all associated logs.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const subjectIndex = subjects.findIndex(s => s && s.name === subject);
            if (subjectIndex !== -1) {
              const updatedSubjects = [...subjects];
              updatedSubjects[subjectIndex].chapters = updatedSubjects[subjectIndex].chapters.filter((_, i) => i !== index);
              
              const updatedLogs = logs.filter(log => !(log.subject === subject && log.chapter === chapter));
              
              setSubjects(updatedSubjects);
              setLogs(updatedLogs);
              await saveData(KEYS.SUBJECTS, updatedSubjects);
              await saveData(KEYS.LOGS, updatedLogs);
            }
          }
        }
      ]
    );
  };

  const getHoursForChapter = (chapter) => {
    if (!chapter || !subject || !Array.isArray(logs)) return 0;
    return logs.filter(log => log && log.subject === subject && log.chapter === chapter).reduce((sum, log) => sum + (log.hours || 0), 0);
  };

  const currentSubject = subjects.find(s => s && s.name === subject);
  const chapters = currentSubject?.chapters || [];

  const renderChapter = ({ item, index }) => {
    if (!item) return null;
    return (
      <ChapterItem 
        chapter={item} 
        hours={getHoursForChapter(item)} 
        index={index}
        onEdit={() => handleEditChapter(item, index)}
        onDelete={() => handleDeleteChapter(item, index)}
      />
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <StudyLogForm subjects={subjects} selectedSubject={subject} onLogAdded={load} />
      
      {chapters.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="document-text-outline" size={80} color={COLORS.secondary} />
          <Text style={styles.emptyTitle}>No Chapters Yet</Text>
          <Text style={styles.emptyText}>Add chapters above to start tracking your study time</Text>
        </View>
      ) : (
        <View style={styles.chaptersSection}>
          {/* <View style={styles.sectionHeader}>
            <Icon name="list" size={24} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Chapters</Text>
          </View> */}
          <FlatList
            data={chapters}
            renderItem={renderChapter}
            keyExtractor={(item, index) => item || `chapter-${index}`}
            style={styles.list}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {/* Edit Modal */}
      <Modal
        visible={editingChapter !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEditingChapter(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Chapter</Text>
            <View style={styles.inputContainer}>
              <Icon name="document-text-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Chapter name..."
                placeholderTextColor={COLORS.textLight}
                value={editChapterName}
                onChangeText={setEditChapterName}
                onSubmitEditing={handleSaveEdit}
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => {
                  setEditingChapter(null);
                  setEditChapterName('');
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
  chaptersSection: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  list: { 
    flex: 1,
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 12,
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

export default ChaptersScreen;