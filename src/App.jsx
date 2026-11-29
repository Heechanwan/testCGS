import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';

import ClassSelect from './components/ClassSelect';
import NameInput from './components/NameInput';
import Test from './components/Test';
import Profile from './components/Profile';
import Admin from './components/Admin';
import InteractiveBackground from './components/InteractiveBackground';
import CopyrightInfo from './components/CopyrightInfo';
import CustomCursor from './components/CustomCursor';
import ThemeSelector from './components/ThemeSelector';
import { SCHOOLS } from './schoolsConfig';

const UNLOCKED_STORAGE_KEY = 'unlockedSchools';

const SchoolProtectedRoute = ({ unlockedSchools, render }) => {
    const { classId } = useParams();
    const school = SCHOOLS[classId];

    if (!school) {
        return <Navigate to="/" replace />;
    }

    if (!unlockedSchools[classId]) {
        return <Navigate to={`/name/${classId}`} replace />;
    }

    return render();
};

function App() {
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
    const [palette, setPalette] = useState(() => localStorage.getItem('palette') || 'default');
    const [unlockedSchools, setUnlockedSchools] = useState(() => {
        try {
            const saved = sessionStorage.getItem(UNLOCKED_STORAGE_KEY);
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });

    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        document.documentElement.setAttribute('data-palette', palette);
        localStorage.setItem('palette', palette);
    }, [palette]);

    useEffect(() => {
        try {
            sessionStorage.setItem(UNLOCKED_STORAGE_KEY, JSON.stringify(unlockedSchools));
        } catch {
            // Ignore storage errors in restricted environments
        }
    }, [unlockedSchools]);

    const toggleTheme = () => {
        setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
    };

    const handleUnlockSchool = (schoolId) => {
        setUnlockedSchools(prev => ({ ...prev, [schoolId]: true }));
    };

    const showBackButton = location.pathname !== '/' && !location.pathname.startsWith('/test/');
    const showThemeToggle = !location.pathname.startsWith('/test/');
    const isHome = location.pathname === '/';

    return (
        <div className="app">
            <CustomCursor />
            <InteractiveBackground />
            {isHome && <CopyrightInfo />}

            {/* Navigation Controls */}
            <div className="top-controls">
                {showBackButton && (
                    <button onClick={() => navigate(-1)} className="btn-control">
                        Назад
                    </button>
                )}
                {showThemeToggle && (
                    <button onClick={toggleTheme} className="btn-control" title="Сменить тему">
                        {theme === 'light' ? '🌙' : '☀️'}
                    </button>
                )}
            </div>

            <Routes>
                {/* Главная страница: выбор школы KAIZEN / GLOBUS и переход в админку */}
                <Route
                    path="/"
                    element={
                        <ClassSelect
                            palette={palette}
                            onSelectPalette={setPalette}
                            ThemeSelector={ThemeSelector}
                        />
                    }
                />
                <Route path="/classes" element={<Navigate to="/" replace />} />
                <Route path="/home" element={<Navigate to="/" replace />} />

                {/* Панель администратора */}
                <Route path="/admin" element={<Admin />} />

                {/* Вход по паролю школы + регистрация ученика */}
                <Route
                    path="/name/:classId"
                    element={
                        <NameInput
                            unlockedSchools={unlockedSchools}
                            onUnlockSchool={handleUnlockSchool}
                        />
                    }
                />

                {/* Тест и профиль защищены паролем выбранной школы */}
                <Route
                    path="/test/:classId/:name"
                    element={
                        <SchoolProtectedRoute
                            unlockedSchools={unlockedSchools}
                            render={() => <Test />}
                        />
                    }
                />
                <Route
                    path="/profile/:classId/:name"
                    element={
                        <SchoolProtectedRoute
                            unlockedSchools={unlockedSchools}
                            render={() => <Profile />}
                        />
                    }
                />

                {/* 404 */}
                <Route
                    path="*"
                    element={
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="centered">
                            <h2>404</h2>
                            <p>Страница не найдена.</p>
                            <button onClick={() => navigate('/')}>На главную</button>
                        </motion.div>
                    }
                />
            </Routes>
        </div>
    );
}

export default App;
