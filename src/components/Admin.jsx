import { useState, useEffect } from 'react';
import { collection, getDocs, doc, deleteDoc, updateDoc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SCHOOLS,
  SCHOOL_IDS,
  DEFAULT_QUESTIONS_COUNT,
  buildStudentDocId,
  parseStudentDocId,
} from '../schoolsConfig';
import { useLanguage, getGroupLabel } from '../i18nUtils';

const ADMIN_PASSWORD = '97485031';

function Admin() {
  const { lang, t } = useLanguage();
  const [authenticated, setAuthenticated] = useState(
    () => sessionStorage.getItem('adminAuthenticated') === 'true'
  );
  const [students, setStudents] = useState({});
  const [password, setPassword] = useState('');
  const [editingName, setEditingName] = useState({});
  const [newName, setNewName] = useState({});
  const [openSchools, setOpenSchools] = useState({});
  const [groupFilters, setGroupFilters] = useState({});
  const [questionLimits, setQuestionLimits] = useState({});
  const [refreshTick, setRefreshTick] = useState(0);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [editedGrade, setEditedGrade] = useState('');
  const [editedAnswers, setEditedAnswers] = useState([]);

  const getGradeColor = (grade) => {
    if (grade >= 80) return 'good';
    if (grade >= 60) return 'mid';
    return 'bad';
  };

  useEffect(() => {
    if (!authenticated) return;

    const fetchAll = async () => {
      const data = {};
      for (const schoolId of SCHOOL_IDS) {
        const schoolCol = collection(db, `results/${schoolId}/students`);
        const snap = await getDocs(schoolCol);
        data[schoolId] = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.grade || 0) - (a.grade || 0));
      }
      setStudents(data);

      const settingsRef = doc(db, 'settings', 'config');
      getDoc(settingsRef).then((snap) => {
        if (snap.exists()) {
          setQuestionLimits(snap.data().maxQuestions || {});
        }
      });

      const initialOpen = {};
      const initialFilters = {};
      SCHOOL_IDS.forEach((id) => {
        initialOpen[id] = true;
        initialFilters[id] = 'ALL';
      });
      setOpenSchools(initialOpen);
      setGroupFilters(initialFilters);
    };

    fetchAll().catch((err) => {
      console.error('Ошибка загрузки:', err);
    });
  }, [authenticated, refreshTick]);

  const toggleSchool = (schoolId) => {
    setOpenSchools((prev) => ({ ...prev, [schoolId]: !prev[schoolId] }));
  };

  const handleAuth = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('adminAuthenticated', 'true');
      setAuthenticated(true);
    } else {
      alert(t.wrongPasswordAlert);
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem('adminAuthenticated');
    setAuthenticated(false);
    setPassword('');
  };

  const handleDelete = async (schoolId, id) => {
    if (!window.confirm(t.deleteConfirm(id))) return;
    await deleteDoc(doc(db, `results/${schoolId}/students/${id}`));
    setStudents((prev) => ({
      ...prev,
      [schoolId]: (prev[schoolId] || []).filter((s) => s.id !== id),
    }));
  };

  const handleToggleRetake = async (schoolId, id, allowed) => {
    await updateDoc(doc(db, `results/${schoolId}/students/${id}`), { retakeAllowed: allowed });
    setStudents((prev) => ({
      ...prev,
      [schoolId]: (prev[schoolId] || []).map((s) =>
        s.id === id ? { ...s, retakeAllowed: allowed } : s
      ),
    }));
  };

  const handleEditName = async (schoolId, student) => {
    const oldId = student.id;
    const rawNewName = newName[`${schoolId}-${oldId}`]?.trim();
    const parsedOld = parseStudentDocId(oldId, student);

    if (!rawNewName || rawNewName === parsedOld.name) {
      handleCancelEdit(schoolId, oldId);
      return;
    }

    const newId = buildStudentDocId(rawNewName, parsedOld.group);
    const oldRef = doc(db, `results/${schoolId}/students/${oldId}`);
    const snap = await getDoc(oldRef);
    const data = snap.data();

    if (!data) {
      alert(t.dataNotFoundError);
      return;
    }

    const updatedData = { ...data, name: rawNewName };
    if (newId !== oldId) {
      await setDoc(doc(db, `results/${schoolId}/students/${newId}`), updatedData);
      await deleteDoc(oldRef);
    } else {
      await updateDoc(oldRef, { name: rawNewName });
    }

    setStudents((prev) => ({
      ...prev,
      [schoolId]: (prev[schoolId] || []).map((s) =>
        s.id === oldId ? { ...s, id: newId, name: rawNewName } : s
      ),
    }));
    handleCancelEdit(schoolId, oldId);
  };

  const handleCancelEdit = (schoolId, id) => {
    setEditingName((prev) => ({ ...prev, [`${schoolId}-${id}`]: false }));
    setNewName((prev) => ({ ...prev, [`${schoolId}-${id}`]: undefined }));
  };

  const handleNameChange = (schoolId, id, value) => {
    setNewName((prev) => ({ ...prev, [`${schoolId}-${id}`]: value }));
  };

  const handleLimitChange = (schoolId, val) => {
    setQuestionLimits((prev) => ({ ...prev, [schoolId]: val }));
  };

  const saveSettings = async () => {
    try {
      await setDoc(
        doc(db, 'settings', 'config'),
        { maxQuestions: questionLimits },
        { merge: true }
      );
      alert(t.settingsSavedAlert);
    } catch (e) {
      console.error('Error saving settings: ', e);
      alert(t.settingsErrorAlert);
    }
  };

  const handleCheck = (schoolId, student) => {
    setSelectedSchool(schoolId);
    setSelectedStudent(student);
    setEditedGrade(student.grade);
    setEditedAnswers((student.answers || []).map((a) => ({ ...a })));
  };

  const closeModal = () => {
    setSelectedStudent(null);
    setSelectedSchool(null);
    setEditedGrade('');
    setEditedAnswers([]);
  };

  const toggleAnswerCorrectness = (index) => {
    const updated = editedAnswers.map((a, i) =>
      i === index ? { ...a, correct: !a.correct } : a
    );
    setEditedAnswers(updated);

    if (updated.length > 0) {
      const correctCount = updated.filter((a) => a.correct).length;
      setEditedGrade(Math.round((correctCount / updated.length) * 100));
    }
  };

  const handleSaveResults = async () => {
    if (!selectedStudent || !selectedSchool) return;

    try {
      const studentRef = doc(db, `results/${selectedSchool}/students/${selectedStudent.id}`);
      await updateDoc(studentRef, {
        grade: Number(editedGrade),
        answers: editedAnswers,
      });

      setStudents((prev) => ({
        ...prev,
        [selectedSchool]: (prev[selectedSchool] || []).map((s) =>
          s.id === selectedStudent.id
            ? { ...s, grade: Number(editedGrade), answers: editedAnswers }
            : s
        ),
      }));
      closeModal();
    } catch (error) {
      console.error('Error saving results:', error);
      alert(t.saveResultsError);
    }
  };

  if (!authenticated) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="centered auth-card">
        <h2>{t.adminPanelBtn}</h2>
        <form onSubmit={handleAuth} className="stacked-form">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.adminPasswordPlaceholder}
            autoFocus
            required
          />
          <button type="submit" className="full-width-btn">
            {t.loginBtn}
          </button>
        </form>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="centered admin">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0 }}>{t.adminTitle}</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={() => setRefreshTick((v) => v + 1)} className="btn-info" style={{ margin: 0 }}>
            {t.refreshBtn}
          </button>
          <button type="button" onClick={handleAdminLogout} className="btn-danger" style={{ margin: 0 }}>
            {t.logoutBtn}
          </button>
        </div>
      </div>

      <div className="admin-settings-card">
        <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>{t.adminSettingsTitle}</h3>
        <p className="admin-settings-desc">
          {t.adminSettingsDesc(DEFAULT_QUESTIONS_COUNT)}
        </p>
        <div className="admin-settings-row">
          {SCHOOL_IDS.map((schoolId) => (
            <div key={schoolId} className="admin-limit-field">
              <label>{schoolId}</label>
              <input
                type="number"
                min="1"
                max="45"
                value={questionLimits[schoolId] || ''}
                onChange={(e) => handleLimitChange(schoolId, e.target.value)}
                placeholder={String(DEFAULT_QUESTIONS_COUNT)}
              />
            </div>
          ))}
          <button onClick={saveSettings} className="btn-save-settings">
            {t.saveSettingsBtn}
          </button>
        </div>
      </div>

      {SCHOOL_IDS.map((schoolId, idx) => {
        const school = SCHOOLS[schoolId];
        const allSchoolStudents = students[schoolId] || [];
        const activeFilter = groupFilters[schoolId] || 'ALL';
        const filteredStudents =
          activeFilter === 'ALL'
            ? allSchoolStudents
            : allSchoolStudents.filter((s) => parseStudentDocId(s.id, s).group === activeFilter);

        return (
          <motion.div
            key={schoolId}
            className="class-accordion"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <div
              className="accordion-header"
              onClick={() => toggleSchool(schoolId)}
              aria-expanded={openSchools[schoolId]}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="accordion-icon">{openSchools[schoolId] ? '−' : '+'}</span>
                <h3 style={{ margin: 0 }}>{school.name}</h3>
                <span className="student-count">
                  {t.studentsCount(allSchoolStudents.length)}
                </span>
              </div>
            </div>

            <AnimatePresence>
              {openSchools[schoolId] && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="admin-filter-bar">
                    <button
                      type="button"
                      className={`filter-chip ${activeFilter === 'ALL' ? 'active' : ''}`}
                      onClick={() => setGroupFilters((prev) => ({ ...prev, [schoolId]: 'ALL' }))}
                    >
                      {t.filterAll} ({allSchoolStudents.length})
                    </button>
                    {school.groups.map((grp) => {
                      const count = allSchoolStudents.filter(
                        (s) => parseStudentDocId(s.id, s).group === grp
                      ).length;
                      return (
                        <button
                          key={grp}
                          type="button"
                          className={`filter-chip ${activeFilter === grp ? 'active' : ''}`}
                          onClick={() => setGroupFilters((prev) => ({ ...prev, [schoolId]: grp }))}
                        >
                          {getGroupLabel(grp, lang)} ({count})
                        </button>
                      );
                    })}
                  </div>

                  {filteredStudents.length === 0 ? (
                    <p style={{ padding: '1.5rem', textAlign: 'center', margin: 0 }}>
                      {t.noResultsYet}
                    </p>
                  ) : (
                    <div className="students-grid">
                      {filteredStudents.map((student, index) => {
                        const parsed = parseStudentDocId(student.id, student);
                        const isEditing = editingName[`${schoolId}-${student.id}`];

                        return (
                          <motion.div
                            key={student.id}
                            className="student-card"
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: Math.min(index * 0.03, 0.3) }}
                          >
                            <div className="student-main">
                              {isEditing ? (
                                <div className="edit-name">
                                  <input
                                    type="text"
                                    value={newName[`${schoolId}-${student.id}`] ?? parsed.name}
                                    onChange={(e) =>
                                      handleNameChange(schoolId, student.id, e.target.value)
                                    }
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                    placeholder={t.newNamePlaceholder}
                                  />
                                  <div className="edit-actions">
                                    <button
                                      onClick={() => handleEditName(schoolId, student)}
                                      className="btn-confirm"
                                    >
                                      {t.saveBtn}
                                    </button>
                                    <button
                                      onClick={() => handleCancelEdit(schoolId, student.id)}
                                      className="btn-cancel"
                                    >
                                      {t.cancelBtn}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  {parsed.group && (
                                    <span className="student-group-tag">
                                      {getGroupLabel(parsed.group, lang)}
                                    </span>
                                  )}
                                  <h4 className="student-name">
                                    {parsed.name}
                                    {student.grade >= 80 && index === 0 && ' 👑'}
                                    {student.grade >= 80 && index === 1 && ' 💎'}
                                    {student.grade >= 80 && index === 2 && ' 🥉'}
                                  </h4>
                                  <div className="grade-container">
                                    <span className="grade-label">{t.gradeLabel}</span>
                                    <span
                                      className={`grade-value grade-${getGradeColor(student.grade ?? 0)}`}
                                    >
                                      {student.grade ?? 0}%
                                    </span>
                                    <div className="progress-bar">
                                      <div
                                        className={`progress-fill progress-${getGradeColor(
                                          student.grade ?? 0
                                        )}`}
                                        style={{ width: `${student.grade ?? 0}%` }}
                                      />
                                    </div>
                                  </div>
                                  {student.inProgress ? (
                                    <span className="inprogress-badge">
                                      {t.inProgressBadge(
                                        student.answers?.length || 0,
                                        student.questionPlan?.length || DEFAULT_QUESTIONS_COUNT
                                      )}
                                    </span>
                                  ) : (
                                    student.retakeAllowed && (
                                      <span className="retake-badge">{t.retakeAllowedBadge}</span>
                                    )
                                  )}
                                </>
                              )}
                            </div>

                            {!isEditing && (
                              <div className="student-actions">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingName({
                                      ...editingName,
                                      [`${schoolId}-${student.id}`]: true,
                                    });
                                  }}
                                  className="action-btn edit"
                                  title={t.editTitle}
                                >
                                  {t.editBtn}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCheck(schoolId, student);
                                  }}
                                  className="action-btn check"
                                  title={t.checkTitle}
                                >
                                  {t.checkBtn}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(schoolId, student.id);
                                  }}
                                  className="action-btn delete"
                                  title={t.deleteBtn}
                                >
                                  {t.deleteBtn}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleRetake(
                                      schoolId,
                                      student.id,
                                      !student.retakeAllowed
                                    );
                                  }}
                                  className={`action-btn retake ${
                                    student.retakeAllowed ? 'active' : ''
                                  }`}
                                  title={student.retakeAllowed ? t.forbidTitle : t.allowTitle}
                                >
                                  {student.retakeAllowed ? t.forbidBtn : t.allowBtn}
                                </button>
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}

      <AnimatePresence>
        {selectedStudent && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className="modal-content"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>
                  {t.modalCheckTitle(parseStudentDocId(selectedStudent.id, selectedStudent).name)}
                </h2>
                <button onClick={closeModal} className="modal-close-btn">
                  ×
                </button>
              </div>

              <div className="modal-grade-row">
                <label>{t.modalGradeLabel}</label>
                <input
                  type="number"
                  value={editedGrade}
                  onChange={(e) => setEditedGrade(e.target.value)}
                />
              </div>

              <div className="answers-list">
                {editedAnswers.length === 0 ? (
                  <p>{t.noAnswersToShow}</p>
                ) : (
                  editedAnswers.map((ans, index) => {
                    const qText =
                      lang === 'uz' && ans.question_uz
                        ? ans.question_uz
                        : ans.question || t.questionTextMissing;
                    const chosenText =
                      lang === 'uz' && ans.answer_uz ? ans.answer_uz : ans.answer;
                    const correctText =
                      lang === 'uz' && ans.correctAnswer_uz
                        ? ans.correctAnswer_uz
                        : ans.correctAnswer;

                    return (
                      <div
                        key={index}
                        className={`modal-answer-card ${ans.correct ? 'is-correct' : 'is-wrong'}`}
                      >
                        <div className="modal-question-title">
                          {index + 1}. {qText}
                        </div>
                        {ans.code && (
                          <pre className="code-block compact">
                            <code>{ans.code}</code>
                          </pre>
                        )}
                        <div className="modal-answer-body">
                          <div>
                            <div>
                              <span className="muted-label">{t.selectedLabel}</span>
                              <strong style={{ color: ans.correct ? '#4CAF50' : '#f44336' }}>
                                {ans.letter ? `${ans.letter}) ` : ''}
                                {chosenText}
                              </strong>
                            </div>
                            {correctText && !ans.correct && (
                              <div style={{ marginTop: '4px' }}>
                                <span className="muted-label">{t.correctLabel}</span>
                                <span style={{ color: '#4CAF50' }}>{correctText}</span>
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => toggleAnswerCorrectness(index)}
                            className={`toggle-correct-btn ${ans.correct ? 'mark-wrong' : 'mark-right'}`}
                          >
                            {ans.correct ? t.markWrong : t.markRight}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="modal-footer">
                <button onClick={closeModal} className="btn-info">
                  {t.cancelBtn}
                </button>
                <button onClick={handleSaveResults}>{t.saveBtn}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default Admin;
