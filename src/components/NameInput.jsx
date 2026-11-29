import { useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'framer-motion';
import { SCHOOLS, buildStudentDocId } from '../schoolsConfig';

function NameInput({ unlockedSchools, onUnlockSchool }) {
  const { classId } = useParams();
  const school = SCHOOLS[classId];
  const navigate = useNavigate();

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
      setPasswordError('Неверный пароль для школы ' + school.name);
    }
  };

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!selectedGroup) {
      setFormError('Выберите ваш класс / группу');
      return;
    }

    if (trimmedName.length < 2) {
      setFormError('Введите настоящее имя и фамилию');
      return;
    }

    setFormError('');
    setSubmitting(true);

    try {
      const studentDocId = buildStudentDocId(trimmedName, selectedGroup);
      const studentRef = doc(db, `results/${classId}/students/${studentDocId}`);
      const studentSnap = await getDoc(studentRef);
      const encodedId = encodeURIComponent(studentDocId);

      if (studentSnap.exists()) {
        navigate(`/profile/${classId}/${encodedId}`);
      } else {
        navigate(`/test/${classId}/${encodedId}`, {
          state: { studentName: trimmedName, studentGroup: selectedGroup },
        });
      }
    } catch (err) {
      console.error('Ошибка проверки ученика:', err);
      setFormError('Не удалось подключиться к базе. Попробуйте еще раз.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isUnlocked) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="centered auth-card"
      >
        <div className="school-pill">{school.name}</div>
        <h2>Вход в {school.name}</h2>
        <p className="hero-subtitle">Введите пароль школы, чтобы перейти к регистрации</p>

        <form onSubmit={handlePasswordSubmit} className="stacked-form">
          <input
            type="password"
            inputMode="numeric"
            value={schoolPassword}
            onChange={(e) => {
              setSchoolPassword(e.target.value);
              if (passwordError) setPasswordError('');
            }}
            placeholder="Пароль школы"
            autoFocus
            required
          />
          {passwordError && <div className="form-error">{passwordError}</div>}
          <button type="submit" className="full-width-btn">
            Войти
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
      <h2>Регистрация на тест</h2>

      <div className="nickname-warning" role="alert">
        <div className="nickname-warning-title">⚠️ ВАЖНО / MUHIM</div>
        <p className="nickname-warning-ru">
          ЕСЛИ БУДЕТ НАПИСАН НИКНЕЙМ, А НЕ НАСТОЯЩЕЕ ИМЯ — ОЦЕНКА ЗА ТЕСТ ЗАСЧИТЫВАТЬСЯ НЕ БУДЕТ.
        </p>
        <p className="nickname-warning-uz">
          AGAR HAQIQIY ISM O&apos;RNIGA NIKNEYM YOZILSA — TEST BAHOSI HISOBGA OLINMAYDI.
        </p>
      </div>

      <form onSubmit={handleRegistrationSubmit} className="stacked-form">
        <div className="field-block">
          <label className="field-label">Выберите класс ({school.name})</label>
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
                {grp}
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <label className="field-label" htmlFor="student-name-input">
            Настоящее имя и фамилия / Haqiqiy ism va familiya
          </label>
          <input
            id="student-name-input"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="Например: Алишер Каримов"
            required
          />
        </div>

        {formError && <div className="form-error">{formError}</div>}

        <button type="submit" className="full-width-btn" disabled={submitting}>
          {submitting ? 'Загрузка...' : 'Начать тест'}
        </button>
      </form>
    </motion.div>
  );
}

export default NameInput;
