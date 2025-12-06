import React, { useState, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import {
    Container, Paper, Typography, TextField, Button, FormControlLabel,
    Checkbox, Alert, Box, MenuItem, Grid, InputAdornment
} from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

const ApplyPage = () => {
    const { user } = useContext(AuthContext);
    const [formData, setFormData] = useState({
        clientId: user.clientId,
        requestedLimit: '',
        termMonths: 12,
        maritalStatus: 'SINGLE',
        hasDelinquency: false,
    });
    const [result, setResult] = useState(null);

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setResult(null);
        try {
            const response = await api.post('/applications/apply', formData);
            setResult({ type: 'success', msg: response.data });
        } catch (error) {
            setResult({ type: 'error', msg: error.response?.data?.message || error.message });
        }
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <AccountBalanceWalletIcon color="primary" fontSize="large"/>
                    <Typography variant="h5" fontWeight="bold">Заявка на кредит</Typography>
                </Box>
                <Typography variant="body1" color="text.secondary" paragraph>
                    Доход и стаж будут взяты из вашего профиля. Обновите их в Кабинете при необходимости.
                </Typography>

                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth required type="number" label="Сумма (BYN)" name="requestedLimit" value={formData.requestedLimit} onChange={handleChange} InputProps={{ endAdornment: <InputAdornment position="end">BYN</InputAdornment> }} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField select fullWidth label="Срок" name="termMonths" value={formData.termMonths} onChange={handleChange}>
                                <MenuItem value={6}>6 мес</MenuItem><MenuItem value={12}>12 мес</MenuItem><MenuItem value={24}>24 мес</MenuItem><MenuItem value={36}>36 мес</MenuItem><MenuItem value={60}>60 мес</MenuItem>
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField select fullWidth label="Семейное положение" name="maritalStatus" value={formData.maritalStatus} onChange={handleChange}>
                                <MenuItem value="SINGLE">Холост</MenuItem><MenuItem value="MARRIED">В браке</MenuItem>
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <FormControlLabel control={<Checkbox name="hasDelinquency" checked={formData.hasDelinquency} onChange={handleChange} color="error" />} label="Были просрочки > 30 дней" />
                        </Grid>
                    </Grid>
                    <Button type="submit" variant="contained" size="large" sx={{ mt: 3, py: 1.5 }} fullWidth>Отправить заявку</Button>
                </Box>
                {result && <Alert severity={result.type} sx={{ mt: 3 }}>{result.msg}</Alert>}
            </Paper>
        </Container>
    );
};

export default ApplyPage;