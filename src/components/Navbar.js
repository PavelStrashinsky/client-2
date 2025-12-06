import React, { useContext } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path ? 'outlined' : 'text';

    return (
        <AppBar position="sticky" color="default" elevation={1} sx={{ bgcolor: 'white' }}>
            <Container maxWidth="lg">
                <Toolbar disableGutters>
                    <Typography
                        variant="h6"
                        component={RouterLink}
                        to="/"
                        sx={{
                            mr: 4,
                            fontWeight: 800,
                            color: 'primary.main',
                            textDecoration: 'none',
                            flexGrow: { xs: 1, md: 0 }
                        }}
                    >
                        RESOURCE PLANNER
                    </Typography>

                    <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 1 }}>

                        {/* Меню для всех (или менеджеров) */}
                        <Button component={RouterLink} to="/projects" variant={isActive('/projects')}>
                            Проекты
                        </Button>
                        <Button component={RouterLink} to="/tasks" variant={isActive('/tasks')}>
                            Задачи
                        </Button>
                        <Button component={RouterLink} to="/employees" variant={isActive('/employees')}>
                            Сотрудники
                        </Button>

                        {/* Главная фишка - Планирование */}
                        <Button
                            component={RouterLink}
                            to="/planning"
                            variant={isActive('/planning')}
                            color="secondary"
                        >
                            Умное планирование
                        </Button>

                        {user.role === 'ADMIN' && (
                            <Button component={RouterLink} to="/admin" variant={isActive('/admin')}>
                                Админка
                            </Button>
                        )}
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                            <AccountCircleIcon />
                            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                                <Typography variant="body2" fontWeight="bold">
                                    {user.username}
                                </Typography>
                                <Typography variant="caption" display="block">
                                    {user.role}
                                </Typography>
                            </Box>
                        </Box>
                        <Button
                            variant="contained"
                            color="error"
                            size="small"
                            onClick={handleLogout}
                            startIcon={<LogoutIcon />}
                        >
                            Выйти
                        </Button>
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
};

export default Navbar;
