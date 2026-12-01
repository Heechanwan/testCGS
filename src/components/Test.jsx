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
import { QUESTIONS, verifyAnswer, resolveCorrectIndex } from '../data/questionsData';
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

const getProgressStorageKey = (classId, studentId) => `testProgress:${classId}:${studentId}`;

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
  const [accumulatedErrors, setAccumulatedErrors] = useState(0);
  const [saving, setSaving] = useState(false);

  const persistProgress = async (payload) => {
    const storageKey = getProgressStorageKey(classId, name);
    try {
      const existingRaw = localStorage.getItem(storageKey);
      const existing = existingRaw ? JSON.parse(existingRaw) : {};
      localStorage.setItem(storageKey, JSON.stringify({ ...existing, ...payload }));
    } catch {
      // Ignore storage errors
    }

    try {
      const studentRef = doc(db, `results/${classId}/students/${name}`);
      await setDoc(studentRef, payload, { merge: true });
    } catch (err) {
      console.error('Ошибка сохранения прогресса:', err);
    }
  };

  useEffect(() => {
    const initTest = async () => {
      setLoading(true);
      try {
        const pool = QUESTIONS;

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
        const firestoreData = studentSnap.exists() ? studentSnap.data() : null;

        // Если тест уже завершен и пересдача не разрешена — переходим в профиль
        if (firestoreData && !firestoreData.inProgress && firestoreData.retakeAllowed === false) {
          navigate(`/profile/${classId}/${encodeURIComponent(name)}`, { replace: true });
          return;
        }

        // Приоритет всегда у Firestore; localStorage используется только если в Firestore еще нет записи
        let localData = null;
        if (!firestoreData) {
          try {
            const raw = localStorage.getItem(getProgressStorageKey(classId, name));
            if (raw) localData = JSON.parse(raw);
          } catch {
            localData = null;
          }
        }

        const resumeSource =
          firestoreData?.inProgress && Array.isArray(firestoreData.questionPlan) && firestoreData.questionPlan.length > 0
            ? firestoreData
            : !firestoreData &&
                localData?.inProgress &&
                Array.isArray(localData.questionPlan) &&
                localData.questionPlan.length > 0
              ? localData
              : null;

        if (resumeSource) {
          const restoredQuestions = resumeSource.questionPlan
            .map((item) => {
              const q = pool[item.index];
              if (!q || !Array.isArray(item.order)) return null;
              return {
                ...q,
                originalIndex: item.index,
                answerOrder: item.order,
              };
            })
            .filter(Boolean);

          if (restoredQuestions.length > 0) {
            // Перепроверяем корректность каждого ответа по хэшу (защита от подмены localStorage)
            const rawSavedAnswers = Array.isArray(resumeSource.answers) ? resumeSource.answers : [];
            const verifiedAnswers = rawSavedAnswers.map((ans, idx) => {
              const q = restoredQuestions[idx];
              if (q && typeof ans.selectedOrigIdx === 'number') {
                return { ...ans, correct: verifyAnswer(q, ans.selectedOrigIdx) };
              }
              return ans;
            });

            const savedAnswered = Array.isArray(resumeSource.answeredQuestions)
              ? resumeSource.answeredQuestions
              : [];
            const savedIndex = Math.min(
              resumeSource.currentQuestionIndex ?? verifiedAnswers.length,
              restoredQuestions.length - 1
            );
            const savedErrors = verifiedAnswers.filter((a) => !a.correct).length;

            setQuestions(restoredQuestions);
            setAnswers(verifiedAnswers);
            setAnsweredQuestions(savedAnswered);
            setCurrentQuestionIndex(savedIndex);

            let extraError = 0;
            if (
              resumeSource.currentSelection &&
              resumeSource.currentSelection.questionIndex === savedIndex &&
              typeof resumeSource.currentSelection.origIdx === 'number'
            ) {
              const currQ = restoredQuestions[savedIndex];
              const selOk = verifyAnswer(currQ, resumeSource.currentSelection.origIdx);
              setSelectedAnswerIdx(resumeSource.currentSelection.origIdx);
              setIsCorrect(selOk);
              if (!selOk) extraError = 1;
            }
            setAccumulatedErrors(savedErrors + extraError);

            if (verifiedAnswers.length > 0) {
              const correctCount = verifiedAnswers.filter((a) => a.correct).length;
              window.dispatchEvent(
                new CustomEvent('update-performance', {
                  detail: { ratio: correctCount / verifiedAnswers.length },
                })
              );
            }

            setLoading(false);
            return;
          }
        }

        // Новый тест (или разрешенная админом пересдача)
        const answered = firestoreData?.answeredQuestions || [];

        let availableQuestions = pool
          .map((q, i) => ({ ...q, originalIndex: i }))
          .filter((q) => !answered.includes(q.originalIndex));

        if (availableQuestions.length < maxQuestions && pool.length > 0) {
          const rest = shuffleArray(
            pool
              .map((q, i) => ({ ...q, originalIndex: i }))
              .filter((q) => answered.includes(q.originalIndex))
          );
          availableQuestions = [...shuffleArray(availableQuestions), ...rest].slice(0, maxQuestions);
        } else {
          availableQuestions = shuffleArray(availableQuestions).slice(0, maxQuestions);
        }

        const prepared = availableQuestions.map((q) => {
          const indices = q.answers.map((_, idx) => idx);
          return {
            ...q,
            answerOrder: shuffleArray(indices),
          };
        });

        const questionPlan = prepared.map((q) => ({
          index: q.originalIndex,
          order: q.answerOrder,
        }));

        const initialSession = {
          name: studentName,
          group: studentGroup,
          school: classId,
          inProgress: true,
          completed: false,
          retakeAllowed: false, // Запрещаем пересдачу до явного разрешения админа
          questionPlan,
          answers: [],
          answeredQuestions: answered,
          currentQuestionIndex: 0,
          currentSelection: null,
          accumulatedErrors: 0,
          updatedAt: new Date().toISOString(),
        };

        try {
          localStorage.setItem(getProgressStorageKey(classId, name), JSON.stringify(initialSession));
        } catch {
          // Ignore storage errors
        }
        await setDoc(studentRef, initialSession, { merge: true });

        setQuestions(prepared);
        setAnsweredQuestions(answered);
      } catch (err) {
        console.error('Error initializing test:', err);
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    };

    initTest();
  }, [classId, name, navigate, studentName, studentGroup]);

  useEffect(() => {
    return () => {
      window.dispatchEvent(new CustomEvent('update-mouse-color', { detail: { color: null } }));
      window.dispatchEvent(new CustomEvent('stop-pulse'));
      window.dispatchEvent(new CustomEvent('update-performance', { detail: { ratio: null } }));
    };
  }, []);

  const handleAnswer = (origIdx, event) => {
    if (selectedAnswerIdx !== null) return;

    const currentQ = questions[currentQuestionIndex];
    const isAnswerCorrect = verifyAnswer(currentQ, origIdx);

    setSelectedAnswerIdx(origIdx);
    setIsCorrect(isAnswerCorrect);

    const audio = new Audio(
      `${import.meta.env.BASE_URL}${isAnswerCorrect ? 'correct.mp3' : 'incorrect.mp3'}`
    );
    audio.play().catch((e) => console.error('Audio play failed', e));

    let updatedErrors = accumulatedErrors;
    if (!isAnswerCorrect) {
      updatedErrors = accumulatedErrors + 1;
      setAccumulatedErrors(updatedErrors);

      setShake(true);
      setScreenGlitch(true);

      setTimeout(() => {
        setShake(false);
        setScreenGlitch(false);
      }, 650);
    }

    persistProgress({
      currentSelection: {
        questionIndex: currentQuestionIndex,
        origIdx,
      },
      accumulatedErrors: updatedErrors,
      updatedAt: new Date().toISOString(),
    });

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
    const verifiedCorrect = verifyAnswer(currentQ, selectedAnswerIdx);
    const correctIdx = resolveCorrectIndex(currentQ);

    const newAnswers = [
      ...answers,
      {
        questionId: currentQ.id,
        selectedOrigIdx: selectedAnswerIdx,
        answer: currentQ.answers[selectedAnswerIdx],
        answer_uz: currentQ.answers_uz?.[selectedAnswerIdx] || currentQ.answers[selectedAnswerIdx],
        letter: selectedLetter,
        correct: verifiedCorrect,
        question: currentQ.question,
        question_uz: currentQ.question_uz || currentQ.question,
        code: currentQ.code || '',
        correctAnswer: correctIdx >= 0 ? currentQ.answers[correctIdx] : '',
        correctAnswer_uz:
          correctIdx >= 0 ? currentQ.answers_uz?.[correctIdx] || currentQ.answers[correctIdx] : '',
      },
    ];
    const newAnsweredQuestions = [...answeredQuestions, currentQ.originalIndex];

    if (currentQuestionIndex + 1 < questions.length) {
      const nextIndex = currentQuestionIndex + 1;
      setAnswers(newAnswers);
      setAnsweredQuestions(newAnsweredQuestions);
      setSelectedAnswerIdx(null);
      setIsCorrect(null);

      window.dispatchEvent(new CustomEvent('stop-pulse'));
      window.dispatchEvent(new CustomEvent('update-mouse-color', { detail: { color: null } }));

      setShake(false);
      setScreenGlitch(false);
      setCurrentQuestionIndex(nextIndex);

      persistProgress({
        answers: newAnswers,
        answeredQuestions: newAnsweredQuestions,
        currentQuestionIndex: nextIndex,
        currentSelection: null,
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    setSaving(true);
    try {
      // Финальный пересчет оценки строго по хэшу ответов
      const verifiedFinalAnswers = newAnswers.map((ans, idx) => {
        const q = questions[idx];
        if (q && typeof ans.selectedOrigIdx === 'number') {
          return { ...ans, correct: verifyAnswer(q, ans.selectedOrigIdx) };
        }
        return ans;
      });
      const correctCount = verifiedFinalAnswers.filter((a) => a.correct).length;
      const grade =
        questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

      const studentRef = doc(db, `results/${classId}/students/${name}`);
      await setDoc(
        studentRef,
        {
          name: studentName,
          group: studentGroup,
          school: classId,
          grade,
          answers: verifiedFinalAnswers,
          answeredQuestions: newAnsweredQuestions,
          inProgress: false,
          completed: true,
          retakeAllowed: false,
          questionPlan: [],
          currentQuestionIndex: 0,
          currentSelection: null,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      localStorage.removeItem(getProgressStorageKey(classId, name));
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
      <>
        <div className="test-backdrop" aria-hidden="true" />
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="centered">
          <p>{t.loadingQuestions}</p>
        </motion.div>
      </>
    );
  }

  if (!questions.length) {
    return (
      <>
        <div className="test-backdrop" aria-hidden="true" />
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="centered">
          <h2>{t.noQuestionsTitle}</h2>
          <p>{t.noQuestionsText}</p>
          <button onClick={() => navigate('/')}>{t.toHome}</button>
        </motion.div>
      </>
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
    <>
      <div className="test-backdrop" aria-hidden="true" />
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
    </>
  );
}

export default Test;
