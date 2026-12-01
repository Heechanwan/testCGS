import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'framer-motion';
import { parseStudentDocId } from '../schoolsConfig';
import { useLanguage, getGroupLabel } from '../i18nUtils';

function Profile() {
  const { classId, name } = useParams();
  const [data, setData] = useState({ grade: 0, retakeAllowed: false });
  const navigate = useNavigate();
  const { lang, t } = useLanguage();

  useEffect(() => {
    const studentRef = doc(db, `results/${classId}/students/${name}`);

    const unsubscribe = onSnapshot(studentRef, (docSnap) => {
      if (docSnap.exists()) {
        const docData = docSnap.data();
        if (docData.inProgress && !docData.completed) {
          navigate(`/test/${classId}/${encodeURIComponent(name)}`, { replace: true });
          return;
        }
        setData(docData);
      }
    });

    return () => unsubscribe();
  }, [classId, name, navigate]);

  const handleRetake = async () => {
    if (data.retakeAllowed && !data.inProgress) {
      const studentRef = doc(db, `results/${classId}/students/${name}`);
      await updateDoc(studentRef, {
        answeredQuestions: [],
        answers: [],
        grade: 0,
        inProgress: false,
        completed: false,
        retakeAllowed: false,
        questionPlan: [],
        currentQuestionIndex: 0,
        currentSelection: null,
        accumulatedErrors: 0,
      });
      localStorage.removeItem(`testProgress:${classId}:${name}`);
      navigate(`/test/${classId}/${encodeURIComponent(name)}`);
    }
  };

  const parsed = parseStudentDocId(name, data);
  const totalAnswers = Array.isArray(data.answers) ? data.answers.length : 0;
  const correctAnswers = Array.isArray(data.answers)
    ? data.answers.filter((a) => a.correct).length
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="centered profile-card"
    >
      <div className="school-pill">
        {classId}
        {parsed.group ? ` • ${getGroupLabel(parsed.group, lang)}` : ''}
      </div>
      <h2>{parsed.name}</h2>

      <div className="profile-score-box">
        <div className="profile-score-value">{data.grade ?? 0}%</div>
        {totalAnswers > 0 && (
          <div className="profile-score-sub">
            {t.correctCountText(correctAnswers, totalAnswers)}
          </div>
        )}
      </div>

      <div className="profile-actions">
        <button
          onClick={() => {
            window.dispatchEvent(new CustomEvent('stop-pulse'));
            window.dispatchEvent(new CustomEvent('update-mouse-color', { detail: { color: null } }));
            window.dispatchEvent(new CustomEvent('update-performance', { detail: { ratio: null } }));
            navigate('/');
          }}
          className="btn-info"
        >
          {t.toHome}
        </button>
        <button
          onClick={handleRetake}
          disabled={!data.retakeAllowed}
          className={data.retakeAllowed ? '' : 'btn-disabled'}
        >
          {data.retakeAllowed ? t.retakeBtn : t.retakeUnavailableBtn}
        </button>
      </div>
    </motion.div>
  );
}

export default Profile;
