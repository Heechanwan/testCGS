import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ANSWER_LETTERS,
  DEFAULT_QUESTIONS_COUNT,
  parseStudentDocId,
} from '../schoolsConfig';
import { useLanguage, getGroupLabel } from '../i18nUtils';

// Функция перемешивания массива (Fisher-Yates)
const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

function Test() {
  const { classId, name } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, t } = useLanguage();

  const parsedStudent = parseStudentDocId(name, location.state || {});
  const studentName = location.state?.studentName || parsedStudent.name;
  const studentGroup = location.state?.studentGroup || parsedStudent.group;

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [answeredQuestions, setAnsweredQuestions] = useState([]);
  const [selectedAnswerIdx, setSelectedAnswerIdx] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [shake, setShake] = useState(false);
  const [screenGlitch, setScreenGlitch] = useState(false);
  const [errorEffects, setErrorEffects] = useState([]);
  const [accumulatedErrors, setAccumulatedErrors] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}questions.json`);
        if (!response.ok) {
          console.error('Failed to fetch questions.json');
          setQuestions([]);
          setLoading(false);
          return;
        }

        const data = await response.json();

        let maxQuestions = DEFAULT_QUESTIONS_COUNT;
        try {
          const settingsSnap = await getDoc(doc(db, 'settings', 'config'));
          if (settingsSnap.exists() && settingsSnap.data().maxQuestions) {
            const limit = Number(settingsSnap.data().maxQuestions[classId]);
            if (limit > 0) maxQuestions = limit;
          }
        } catch (e) {
          console.error('Error fetching settings, using default 15', e);
        }

        const studentRef = doc(db, `results/${classId}/students/${name}`);
        const studentSnap = await getDoc(studentRef);

        if (studentSnap.exists()) {
          const studentData = studentSnap.data();
          if (studentData.retakeAllowed === false) {
            navigate(`/profile/${classId}/${encodeURIComponent(name)}`, { replace: true });
            return;
          }
        }

        const answered = studentSnap.exists() ? studentSnap.data().answeredQuestions || [] : [];
        const pool = data[classId] || data.questions || [];

        let availableQuestions = pool
          .map((q, i) => ({ ...q, originalIndex: i }))
          .filter((q) => !answered.includes(q.originalIndex));

        if (availableQuestions.length === 0 && pool.length > 0) {
          availableQuestions = pool.map((q, i) => ({ ...q, originalIndex: i }));
        }

        availableQuestions = shuffleArray(availableQuestions).slice(0, maxQuestions);

        // Перемешиваем индексы ответов, чтобы переключение RU <-> UZ сохраняло позиции и буквы A/B/C/D
        const prepared = availableQuestions.map((q) => {
          const indices = q.answers.map((_, idx) => idx);
          const correctIndex = q.answers.indexOf(q.correct);
          return {
            ...q,
            answerOrder: shuffleArray(indices),
            correctIndex,
          };
        });

        setQuestions(prepared);
        setAnsweredQuestions(answered);
      } catch (err) {
        console.error('Error loading questions:', err);
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [classId, name, navigate]);

  useEffect(() => {
    return () => {
      window.dispatchEvent(new CustomEvent('update-mouse-color', { detail: { color: null } }));
      window.dispatchEvent(new CustomEvent('stop-pulse'));
      window.dispatchEvent(new CustomEvent('update-performance', { detail: { ratio: null } }));
    };
  }, []);

  const handleAnswer = (origIdx, event) => {
    setSelectedAnswerIdx(origIdx);
    const isAnswerCorrect = origIdx === questions[currentQuestionIndex].correctIndex;
    setIsCorrect(isAnswerCorrect);

    const audio = new Audio(
      `${import.meta.env.BASE_URL}${isAnswerCorrect ? 'correct.mp3' : 'incorrect.mp3'}`
    );
    audio.play().catch((e) => console.error('Audio play failed', e));

    if (!isAnswerCorrect) {
      const newErrorCount = accumulatedErrors + 1;
      setAccumulatedErrors(newErrorCount);

      setShake(true);
      setScreenGlitch(true);

      const effects = [];
      const numEffects = 5 + newErrorCount * 5;
      const colors = ['#ff0000', '#00ff00', '#0000ff', '#ff00ff', '#00ffff', '#ffff00'];

      for (let i = 0; i < numEffects; i++) {
        effects.push({
          id: i,
          top: Math.random() * 100,
          left: Math.random() * 100,
          size: 1 + Math.random() * 3,
          rotation: (Math.random() - 0.5) * 90,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
      setErrorEffects(effects);

      setTimeout(() => {
        setShake(false);
        setScreenGlitch(false);
        setErrorEffects([]);
      }, 800);
    }

    const color = isAnswerCorrect ? '#4CAF50' : '#B3261E';

    if (event) {
      const label = event.target.closest('label');
      if (label) {
        const rect = label.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;

        window.dispatchEvent(new CustomEvent('trigger-ripple', { detail: { x, y, color } }));
        window.dispatchEvent(new CustomEvent('start-pulse', { detail: { x, y, color } }));
      }
    }

    window.dispatchEvent(new CustomEvent('update-mouse-color', { detail: { color } }));

    const currentCorrectCount = answers.filter((a) => a.correct).length + (isAnswerCorrect ? 1 : 0);
    const totalAnswered = answers.length + 1;
    const ratio = currentCorrectCount / totalAnswered;

    window.dispatchEvent(new CustomEvent('update-performance', { detail: { ratio } }));
  };

  const handleNext = async () => {
    if (saving || selectedAnswerIdx === null) return;

    const currentQ = questions[currentQuestionIndex];
    const letterPos = currentQ.answerOrder.indexOf(selectedAnswerIdx);
    const selectedLetter = letterPos >= 0 ? ANSWER_LETTERS[letterPos] : '';

    const newAnswers = [
      ...answers,
      {
        answer: currentQ.answers[selectedAnswerIdx],
        answer_uz: currentQ.answers_uz?.[selectedAnswerIdx] || currentQ.answers[selectedAnswerIdx],
        letter: selectedLetter,
        correct: isCorrect,
        question: currentQ.question,
        question_uz: currentQ.question_uz || currentQ.question,
        code: currentQ.code || '',
        correctAnswer: currentQ.correct,
        correctAnswer_uz: currentQ.correct_uz || currentQ.correct,
      },
    ];
    const newAnsweredQuestions = [...answeredQuestions, currentQ.originalIndex];

    if (currentQuestionIndex + 1 < questions.length) {
      setAnswers(newAnswers);
      setAnsweredQuestions(newAnsweredQuestions);
      setSelectedAnswerIdx(null);
      setIsCorrect(null);

      window.dispatchEvent(new CustomEvent('stop-pulse'));
      window.dispatchEvent(new CustomEvent('update-mouse-color', { detail: { color: null } }));

      setShake(false);
      setScreenGlitch(false);
      setErrorEffects([]);
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      return;
    }

    setSaving(true);
    try {
      const correctCount = newAnswers.filter((a) => a.correct).length;
      const grade = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

      const studentRef = doc(db, `results/${classId}/students/${name}`);
      await setDoc(
        studentRef,
        {
          name: studentName,
          group: studentGroup,
          school: classId,
          grade,
          answers: newAnswers,
          answeredQuestions: newAnsweredQuestions,
          retakeAllowed: false,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      navigate(`/profile/${classId}/${encodeURIComponent(name)}`);
    } catch (err) {
      console.error('Ошибка сохранения результата:', err);
      alert(t.saveErrorAlert);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="centered">
        <p>{t.loadingQuestions}</p>
      </motion.div>
    );
  }

  if (!questions.length) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="centered">
        <h2>{t.noQuestionsTitle}</h2>
        <p>{t.noQuestionsText}</p>
        <button onClick={() => navigate('/')}>{t.toHome}</button>
      </motion.div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;
  const displayQuestion =
    lang === 'uz' && currentQuestion.question_uz
      ? currentQuestion.question_uz
      : currentQuestion.question;
  const answerTexts =
    lang === 'uz' && Array.isArray(currentQuestion.answers_uz)
      ? currentQuestion.answers_uz
      : currentQuestion.answers;

  return (
    <AnimatePresence mode="wait">
      {screenGlitch && (
        <div
          className="screen-glitch-active"
          style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 9000,
          }}
        />
      )}

      {errorEffects.map((effect) => (
        <div
          key={effect.id}
          className="error-text-glitch"
          style={{
            top: `${effect.top}%`,
            left: `${effect.left}%`,
            fontSize: `${effect.size}rem`,
            transform: `rotate(${effect.rotation}deg)`,
            color: effect.color,
            textShadow: `2px 2px 0px ${effect.color === '#ff0000' ? '#00ffff' : '#ff0000'}`,
          }}
        >
          ERROR
        </div>
      ))}

      <motion.div
        key={currentQuestionIndex}
        className={`centered test test-wide border-beam ${selectedAnswerIdx !== null ? 'active' : ''} ${
          selectedAnswerIdx !== null ? (isCorrect ? 'beam-green' : 'beam-red') : ''
        }`}
        initial={{ opacity: 0, y: 20 }}
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : { opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.35 }}
      >
        <div className="test-header-meta">
          <div className="student-meta-pill">
            {classId} {studentGroup ? `• ${getGroupLabel(studentGroup, lang)}` : ''} • {studentName}
          </div>
          <div className="strike-counter">{t.strikesLabel(accumulatedErrors)}</div>
        </div>

        <div className="test-progress-track" aria-hidden="true">
          <div className="test-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <h2 className="question-counter">
          {t.questionProgress(currentQuestionIndex + 1, questions.length)}
        </h2>

        <p className="question-text">{displayQuestion}</p>

        {currentQuestion.code && (
          <pre className="code-block">
            <code>{currentQuestion.code}</code>
          </pre>
        )}

        <div className="answers-container">
          {currentQuestion.answerOrder.map((origIdx, letterIdx) => {
            const answerText = answerTexts[origIdx] ?? currentQuestion.answers[origIdx];
            const letter = ANSWER_LETTERS[letterIdx] || String(letterIdx + 1);
            const isSelected = selectedAnswerIdx === origIdx;
            const isCodeAnswer = answerText.includes('\n');

            return (
              <label
                key={origIdx}
                className={`answer-option ${
                  isSelected ? (isCorrect ? 'border-green' : 'border-red') : ''
                }`}
              >
                <input
                  type="radio"
                  name={`answer-${currentQuestionIndex}`}
                  checked={isSelected}
                  onChange={(e) => handleAnswer(origIdx, e)}
                  disabled={selectedAnswerIdx !== null}
                />
                <span className="answer-letter">{letter}</span>
                {isCodeAnswer ? (
                  <pre className="answer-code">
                    <code>{answerText}</code>
                  </pre>
                ) : (
                  <span className="answer-text">{answerText}</span>
                )}
              </label>
            );
          })}
        </div>

        <button
          onClick={handleNext}
          disabled={selectedAnswerIdx === null || saving}
          className="full-width-btn"
          style={{ marginTop: '1.25rem' }}
        >
          {saving
            ? t.saving
            : currentQuestionIndex + 1 < questions.length
              ? t.nextBtn
              : t.finishBtn}
        </button>
      </motion.div>
    </AnimatePresence>
  );
}

export default Test;
