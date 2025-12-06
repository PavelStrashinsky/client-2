import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import api from '../api/axios';
import {
    Container, Paper, Typography, TextField, Button, Box, Link,
    Alert, MenuItem, Grid
} from '@mui/material';

const RegisterPage = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: '', password: '', fullName: '',
        passport: '', monthlyIncome: '', birthDate: '',
        maritalStatus: 'SINGLE',
        role: 'CLIENT'
    });

    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');

    const validateForm = () => {
        let newErrors = {};
        let isValid = true;

        if (!form.username.trim()) { newErrors.username = "Введите логин"; isValid = false; }
        if (!form.password || form.password.length < 6) { newErrors.password = "Минимум 6 символов"; isValid = false; }
        if (!form.fullName.trim()) { newErrors.fullName = "Введите ФИО"; isValid = false; }

        if (form.role === 'CLIENT') {
            if (!form.passport.trim()) { newErrors.passport = "Введите паспорт"; isValid = false; }
            if (!form.monthlyIncome || Number(form.monthlyIncome) < 0) { newErrors.monthlyIncome = "Корректный доход"; isValid = false; }
            if (!form.birthDate) { newErrors.birthDate = "Выберите дату"; isValid = false; }
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        const payload = { ...form };
        if (form.role === 'EMPLOYEE') {
            payload.passport = null;
            payload.monthlyIncome = null;
            payload.birthDate = null;
            payload.maritalStatus = null;
        }

        try {
            const res = await api.post('/auth/register', payload);
            if (!res.data.token && res.data.role === 'EMPLOYEE') {
                alert('Аккаунт создан. Ожидайте подтверждения администратором.');
                navigate('/login');
            } else {
                login({
                    username: res.data.username,
                    role: res.data.role,
                    clientId: res.data.clientId
                }, res.data.token);
                navigate('/');
            }
        } catch (err) {
            setServerError(err.response?.data?.message || err.message);
        }
    };

    const handleChange = (prop) => (event) => {
        setForm({ ...form, [prop]: event.target.value });
        setErrors({ ...errors, [prop]: '' });
    };

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Typography component="h1" variant="h5" align="center" gutterBottom fontWeight="bold">
                    Регистрация
                </Typography>

                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <TextField select label="Роль" value={form.role} onChange={handleChange('role')} fullWidth>
                                <MenuItem value="CLIENT">Клиент (Пользователь)</MenuItem>
                                <MenuItem value="EMPLOYEE">Сотрудник (Менеджер)</MenuItem>
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField required label="Логин" value={form.username} onChange={handleChange('username')} error={!!errors.username} helperText={errors.username} fullWidth/>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField required type="password" label="Пароль" value={form.password} onChange={handleChange('password')} error={!!errors.password} helperText={errors.password} fullWidth/>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField required label="ФИО" value={form.fullName} onChange={handleChange('fullName')} error={!!errors.fullName} helperText={errors.fullName} fullWidth/>
                        </Grid>

                        {form.role === 'CLIENT' && (
                            <>
                                <Grid item xs={12}>
                                    <TextField required label="Паспортные данные" value={form.passport} onChange={handleChange('passport')} error={!!errors.passport} helperText={errors.passport} fullWidth/>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField required type="number" label="Доход (BYN)" value={form.monthlyIncome} onChange={handleChange('monthlyIncome')} error={!!errors.monthlyIncome} helperText={errors.monthlyIncome} fullWidth/>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField required type="date" label="Дата рождения" InputLabelProps={{ shrink: true }} value={form.birthDate} onChange={handleChange('birthDate')} error={!!errors.birthDate} helperText={errors.birthDate} fullWidth/>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField select label="Семейное положение" value={form.maritalStatus} onChange={handleChange('maritalStatus')} fullWidth>
                                        <MenuItem value="SINGLE">Холост / Не замужем</MenuItem>
                                        <MenuItem value="MARRIED">В браке</MenuItem>
                                    </TextField>
                                </Grid>
                            </>
                        )}
                    </Grid>

                    {serverError && <Alert severity="error" sx={{ mt: 2 }}>{serverError}</Alert>}

                    <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2, py: 1.5 }}>Создать аккаунт</Button>

                    <Box textAlign="center">
                        <Link component={RouterLink} to="/login" variant="body2">Уже есть аккаунт? Войти</Link>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
};

export default RegisterPage;