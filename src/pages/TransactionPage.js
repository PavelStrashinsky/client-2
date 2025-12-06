import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
    Container, Paper, Typography, TextField, Button, MenuItem, Box, Alert, Grid, CircularProgress
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';

const TransactionPage = () => {
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        cardId: '',
        amount: '',
        mccCode: '5411',
        description: 'Тестовая покупка'
    });
    const [response, setResponse] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCards = async () => {
            try {
                const res = await api.get('/client/dashboard');
                const activeCards = res.data.cards.filter(c => c.status === 'ACTIVE');
                setCards(activeCards);
                if (activeCards.length > 0) {
                    setFormData(prev => ({ ...prev, cardId: activeCards[0].id }));
                }
                setLoading(false);
            } catch (err) {
                setError("Не удалось загрузить карты");
                setLoading(false);
            }
        };
        fetchCards();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setResponse(null);
        try {
            const res = await api.post('/transactions/simulate', formData);
            setResponse(res.data);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        }
    };

    if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <PaymentIcon color="primary" fontSize="large" />
                    <Typography variant="h5" fontWeight="bold">
                        Имитация покупки
                    </Typography>
                </Box>

                {cards.length === 0 ? (
                    <Alert severity="warning">У вас нет активных карт для совершения покупок.</Alert>
                ) : (
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    required
                                    label="Выберите карту"
                                    name="cardId"
                                    value={formData.cardId}
                                    onChange={handleChange}
                                >
                                    {cards.map((card) => (
                                        <MenuItem key={card.id} value={card.id}>
                                            {card.cardNumber} (Баланс: {card.balance} BYN)
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    required
                                    type="number"
                                    label="Сумма (BYN)"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleChange}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Категория (MCC)"
                                    name="mccCode"
                                    value={formData.mccCode}
                                    onChange={handleChange}
                                >
                                    <MenuItem value="5411">Супермаркеты (1%)</MenuItem>
                                    <MenuItem value="5541">АЗС (5%)</MenuItem>
                                    <MenuItem value="7997">Партнеры/Спорт (Баллы)</MenuItem>
                                    <MenuItem value="0000">Прочее (0%)</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid item xs={12}>
                                <Button type="submit" variant="contained" size="large" fullWidth>
                                    Оплатить
                                </Button>
                            </Grid>
                        </Grid>
                    </Box>
                )}

                {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}

                {response && (
                    <Alert
                        severity={response.status === 'COMPLETED' ? 'success' : 'error'}
                        sx={{ mt: 3 }}
                    >
                        <Typography variant="subtitle1" fontWeight="bold">
                            {response.status === 'COMPLETED' ? 'Успешно!' : 'Ошибка'}
                        </Typography>
                        <Typography variant="body2">{response.message}</Typography>
                        {response.currentBalance && (
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                Текущий баланс: <b>{response.currentBalance} BYN</b>
                            </Typography>
                        )}
                    </Alert>
                )}
            </Paper>
        </Container>
    );
};

export default TransactionPage;