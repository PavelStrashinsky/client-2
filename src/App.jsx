import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
// Импортируем твою новую страницу
import PlanningPage from './pages/PlanningPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';

// Компонент для защиты маршрутов (пропускает только если вошел)
const PrivateRoute = ({ children, roles = [] }) => {
    const { user, loading } = useContext(AuthContext);
    const location = useLocation();

    if (loading) return <div>Загрузка...</div>;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

    // Если нужны роли, можно раскомментировать проверку
    // if (roles.length > 0 && !roles.includes(user.role)) return <div>Нет доступа</div>;

    return children;
};

function AppContent() {
    const { user } = useContext(AuthContext);
    return (
        <>
            {user && <Navbar />}
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Главная страница - перенаправляем на планирование */}
                <Route path="/" element={<Navigate to="/planning" />} />

                {/* Новая страница планирования */}
                <Route path="/planning" element={
                    <PrivateRoute><PlanningPage /></PrivateRoute>
                } />

                {/* Остальные страницы можно добавить потом (Employees, Projects) */}
                <Route path="*" element={<div>Страница не найдена</div>} />
            </Routes>
        </>
    );
}

export default function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AuthProvider>
                <Router>
                    <AppContent />
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}
