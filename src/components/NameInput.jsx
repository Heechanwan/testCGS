import { useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'framer-motion';
import { SCHOOLS, buildStudentDocId } from '../schoolsConfig';
import { useLanguage, getGroupLabel } from '../i18nUtils';

function NameInput({ unlockedSchools, onUnlockSchool }) {
  const { classId } = useParams();
  const school = SCHOOLS[classId];
  const navigate = useNavigate();
  const { lang, t } = useLanguage();

  const [schoolPassword, setSchoolPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [name, setName] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!school) {
    return <Navigate to="/" replace />;
  }

  const isUnlocked = Boolean(unlockedSchools[classId]);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (schoolPassword.trim() === school.password) {
      setPasswordError('');
      onUnlockSchool(classId);
    } else {
      setPasswordError('wrong_password');
    }
  };

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!selectedGroup) {
      setFormError('select_class');
      return;
    }

    if (trimmedName.length < 2) {
      setFormError('enter_name');
      return;
    }

    setFormError('');
    setSubmitting(true);

    try {
      const studentDocId = buildStudentDocId(trimmedName, selectedGroup);
      const studentRef = doc(db, `results/${classId}/students/${studentDocId}`);
      const studentSnap = await getDoc(studentRef);
      const encodedId = encodeURIComponent(studentDocId);

      if (studentSnap.exists() && !studentSnap.data()?.inProgress) {
        navigate(`/profile/${classId}/${encodedId}`);
      } else {
        navigate(`/test/${classId}/${encodedId}`, {
          state: { studentName: trimmedName, studentGroup: selectedGroup },
        });
      }
    } catch (err) {
      console.error('Ошибка проверки ученика:', err);
      setFormError('connection');
    } finally {
      setSubmitting(false);
    }
  };

  const formErrorMessage =
    formError === 'select_class'
      ? t.errSelectClass
      : formError === 'enter_name'
        ? t.errEnterName
        : formError === 'connection'
          ? t.errConnection
          : '';

  if (!isUnlocked) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="centered auth-card"
      >
        <div className="school-pill">{school.name}</div>
        <h2>{t.schoolAuthTitle(school.name)}</h2>
        <p className="hero-subtitle">{t.schoolAuthSubtitle}</p>

        <form onSubmit={handlePasswordSubmit} className="stacked-form">
          <input
            type="password"
            inputMode="numeric"
            value={schoolPassword}
            onChange={(e) => {
              setSchoolPassword(e.target.value);
              if (passwordError) setPasswordError('');
            }}
            placeholder={t.schoolPasswordPlaceholder}
            autoFocus
            required
          />
          {passwordError && (
            <div className="form-error">{t.schoolPasswordError(school.name)}</div>
          )}
          <button type="submit" className="full-width-btn">
            {t.loginBtn}
          </button>
        </form>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="centered registration-card"
    >
      <div className="school-pill">{school.name}</div>
      <h2>{t.regTitle}</h2>

      <div className="nickname-warning" role="alert">
        <div className="nickname-warning-title">{t.regWarningHeader}</div>
        <p className="nickname-warning-ru">{t.regWarningRu}</p>
        <p className="nickname-warning-uz">{t.regWarningUz}</p>
      </div>

      <form onSubmit={handleRegistrationSubmit} className="stacked-form">
        <div className="field-block">
          <label className="field-label">{t.selectClassLabel(school.name)}</label>
          <div className="group-chips">
            {school.groups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => {
                  setSelectedGroup(grp);
                  if (formError) setFormError('');
                }}
                className={`group-chip ${selectedGroup === grp ? 'selected' : ''}`}
              >
                {getGroupLabel(grp, lang)}
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <label className="field-label" htmlFor="student-name-input">
            {t.nameLabel}
          </label>
          <input
            id="student-name-input"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder={t.namePlaceholder}
            required
          />
        </div>

        {formErrorMessage && <div className="form-error">{formErrorMessage}</div>}

        <button type="submit" className="full-width-btn" disabled={submitting}>
          {submitting ? t.loading : t.startTestBtn}
        </button>
      </form>
    </motion.div>
  );
}

export default NameInput;
