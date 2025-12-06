import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import {
    Container, Grid, Paper, Typography, Card, CardContent, CardActions, Button,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip,
    Tabs, Tab, Box, CircularProgress, LinearProgress, Dialog, DialogTitle,
    DialogContent, TextField, DialogActions, Alert, MenuItem
} from '@mui/material';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import LoyaltyIcon from '@mui/icons-material/Loyalty';
import SendIcon from '@mui/icons-material/Send';
import AddCardIcon from '@mui/icons-material/AddCard';
import EditIcon from '@mui/icons-material/Edit';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import SpeedIcon from '@mui/icons-material/Speed';

const DashboardPage = () => {
    const [data, setData] = useState(null);
    const [bonusHistory, setBonusHistory] = useState([]);
    const [transactionHistory, setTransactionHistory] = useState([]);

    const [mainTab, setMainTab] = useState(0);
    const [historyTab, setHistoryTab] = useState(0);

    const [modalType, setModalType] = useState(null);
    const [selectedCardId, setSelectedCardId] = useState(null);
    const [selectedLoanId, setSelectedLoanId] = useState(null);
    const [amount, setAmount] = useState('');
    const [receiverCard, setReceiverCard] = useState('');
    const [newIncome, setNewIncome] = useState('');
    const [employmentDate, setEmploymentDate] = useState('');
    const [msg, setMsg] = useState(null);

    const fetchData = async () => {
        try {
            const [dashRes, bRes, tRes] = await Promise.all([
                api.get('/client/dashboard'),
                api.get('/client/bonuses/history'),
                api.get('/client/transactions/history')
            ]);
            setData(dashRes.data);
            setBonusHistory(bRes.data);
            setTransactionHistory(tRes.data);
        } catch (err) {
            console.error("Ошибка загрузки", err);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleAction = async () => {
        setMsg(null);
        try {
            if (modalType === 'topup') {
                await api.post(`/client/cards/${selectedCardId}/topup`, { amount: Number(amount) });
                setMsg({ type: 'success', text: 'Баланс пополнен!' });
            } else if (modalType === 'p2p') {
                await api.post('/client/cards/p2p', { senderCardId: selectedCardId, receiverCardNumber: receiverCard, amount: Number(amount) });
                setMsg({ type: 'success', text: 'Перевод отправлен!' });
            } else if (modalType === 'convert') {
                await api.post('/client/bonuses/convert', { points: Number(amount) });
                setMsg({ type: 'success', text: 'Баллы конвертированы!' });
            } else if (modalType === 'profile') {
                await api.post('/client/profile/update', { income: newIncome, employmentDate: employmentDate });
                setMsg({ type: 'success', text: 'Профиль обновлен, рейтинг пересчитан' });
            } else if (modalType === 'pay_loan') {
                await api.post(`/client/loans/${selectedLoanId}/pay`, { cardId: selectedCardId, amount: Number(amount) });
                setMsg({ type: 'success', text: 'Кредит оплачен!' });
            }

            setTimeout(() => {
                setModalType(null);
                setAmount('');
                setReceiverCard('');
                fetchData();
            }, 1500);
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Ошибка' });
        }
    };

    const handleBlock = async (cardId) => {
        if (!window.confirm("Блокировать карту?")) return;
        await api.post(`/client/cards/${cardId}/block`);
        fetchData();
    };

    const openModal = (type, id = null) => {
        setModalType(type);
        if (type === 'pay_loan') setSelectedLoanId(id);
        else setSelectedCardId(id);

        setAmount('');
        setReceiverCard('');
        setMsg(null);

        if (type === 'profile' && data) {
            setNewIncome(data.monthlyIncome || '');
            setEmploymentDate(data.employmentStartDate || '');
        } else {
            setNewIncome('');
            setEmploymentDate('');
        }
    };

    if (!data) return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;

    const activeCards = data.cards.filter(c => c.status === 'ACTIVE');

    const getScoreColor = (score) => {
        if (score >= 75) return 'success.main';
        if (score >= 40) return 'warning.main';
        return 'error.main';
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>

            {}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontWeight="bold">Привет, {data.fullName}</Typography>
                    <Box display="flex" alignItems="center" gap={1} mt={1}>
                        {}
                        <Button
                            size="small"
                            startIcon={<EditIcon />}
                            onClick={() => openModal('profile')}
                            variant="outlined"
                        >
                            Мой доход и стаж
                        </Button>
                    </Box>
                </Box>

                {}
                <Paper sx={{ p: 2, bgcolor: '#f8fafc', minWidth: 180, textAlign: 'center', border: '1px solid #e2e8f0' }}>
                    <Typography variant="caption" color="text.secondary">КРЕДИТНЫЙ РЕЙТИНГ</Typography>
                    <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <SpeedIcon sx={{ color: getScoreColor(data.creditHistoryScore) }} />
                        <Typography variant="h4" fontWeight="bold" sx={{ color: getScoreColor(data.creditHistoryScore) }}>
                            {data.creditHistoryScore}
                        </Typography>
                    </Box>
                    <Chip
                        label={data.riskClass === 'NONE' ? 'Не рассчитан' : data.riskClass}
                        size="small"
                        sx={{ mt: 0.5, fontWeight: 'bold' }}
                        color={data.riskClass === 'LOW' ? 'success' : data.riskClass === 'MIDDLE' ? 'warning' : 'error'}
                    />
                </Paper>

                {}
                <Paper sx={{ p: 2, bgcolor: 'primary.main', color: 'white', minWidth: 180, textAlign: 'center' }}>
                    <Typography variant="subtitle2">БОНУСЫ</Typography>
                    <Typography variant="h4" fontWeight="bold">{data.pointsBalance}</Typography>
                    <Button
                        size="small" variant="contained" color="secondary"
                        onClick={() => openModal('convert')} sx={{ mt: 1 }}
                        disabled={data.pointsBalance < 10}
                    >
                        Обменять
                    </Button>
                </Paper>
            </Box>

            {}
            <Paper sx={{ mb: 4 }}>
                <Tabs value={mainTab} onChange={(e, v) => setMainTab(v)} centered>
                    <Tab label="Мои Карты" icon={<CreditCardIcon/>} />
                    <Tab label="Кредиты" icon={<AccountBalanceIcon/>} />
                    <Tab label="История операций" icon={<LoyaltyIcon/>} />
                </Tabs>
            </Paper>

            {}
            {mainTab === 0 && (
                <Grid container spacing={3}>
                    {data.cards.length === 0 && <Grid item xs={12}><Typography align="center">Нет активных карт</Typography></Grid>}
                    {data.cards.map(card => (
                        <Grid item xs={12} md={6} key={card.id}>
                            <Card sx={{ borderLeft: card.status === 'ACTIVE' ? '5px solid #2563eb' : '5px solid #ef4444' }}>
                                <CardContent>
                                    <Box display="flex" justifyContent="space-between">
                                        <Typography variant="h6" fontFamily="monospace">
                                            {card.cardNumber.match(/.{1,4}/g).join(' ')}
                                        </Typography>
                                        <Chip label={card.status} color={card.status === 'ACTIVE' ? 'success' : 'error'} size="small" />
                                    </Box>
                                    <Box mt={3}>
                                        <Typography variant="caption" color="text.secondary">Баланс (Собственные средства)</Typography>
                                        <Typography variant="h4" fontWeight="bold">{card.balance} <small>BYN</small></Typography>
                                    </Box>
                                </CardContent>
                                <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                                    <Box>
                                        {card.status === 'ACTIVE' && (
                                            <>
                                                <Button size="small" startIcon={<AddCardIcon />} onClick={() => openModal('topup', card.id)} sx={{mr: 1}}>
                                                    Пополнить
                                                </Button>
                                                <Button size="small" startIcon={<SendIcon />} onClick={() => openModal('p2p', card.id)}>
                                                    Перевод
                                                </Button>
                                            </>
                                        )}
                                    </Box>
                                    {card.status === 'ACTIVE' && (
                                        <Button size="small" color="error" onClick={() => handleBlock(card.id)}>
                                            Блок
                                        </Button>
                                    )}
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {}
            {mainTab === 1 && (
                <Grid container spacing={3}>
                    {!data.loans || data.loans.length === 0 ? (
                        <Grid item xs={12}><Typography align="center" sx={{mt:2}}>У вас нет активных кредитов</Typography></Grid>
                    ) : (
                        data.loans.map(loan => {
                            const progress = ((loan.totalRepay - loan.remainingDebt) / loan.totalRepay) * 100;
                            return (
                                <Grid item xs={12} md={6} key={loan.id}>
                                    <Paper sx={{ p: 3, border: '1px solid #cbd5e1' }}>
                                        <Box display="flex" justifyContent="space-between" mb={2}>
                                            <Typography variant="h6" fontWeight="bold">Кредит #{loan.id}</Typography>
                                            <Chip label={loan.status} color={loan.status === 'ACTIVE' ? 'warning' : 'success'} />
                                        </Box>

                                        <Grid container spacing={2} mb={2}>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary">Остаток долга</Typography>
                                                <Typography variant="h5" color="error.main" fontWeight="bold">{loan.remainingDebt} BYN</Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary">Ежемесячный платеж</Typography>
                                                <Typography variant="h6">{loan.monthlyPayment} BYN</Typography>
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Typography variant="caption" color="text.secondary">Взято: {loan.principalAmount} BYN. Всего вернуть: {loan.totalRepay} BYN</Typography>
                                            </Grid>
                                        </Grid>

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <LinearProgress
                                                variant="determinate"
                                                value={progress}
                                                sx={{ flexGrow: 1, height: 8, borderRadius: 5 }}
                                            />
                                            <Typography variant="caption">{Math.round(progress)}%</Typography>
                                        </Box>

                                        {loan.status === 'ACTIVE' && (
                                            <Button
                                                variant="contained"
                                                fullWidth
                                                sx={{ mt: 3 }}
                                                disabled={activeCards.length === 0}
                                                onClick={() => openModal('pay_loan', loan.id)}
                                            >
                                                Внести платеж
                                            </Button>
                                        )}
                                        {activeCards.length === 0 && loan.status === 'ACTIVE' && (
                                            <Typography variant="caption" color="error" display="block" mt={1} align="center">
                                                Нужна активная карта для оплаты
                                            </Typography>
                                        )}
                                    </Paper>
                                </Grid>
                            );
                        })
                    )}
                </Grid>
            )}

            {}
            {mainTab === 2 && (
                <Paper>
                    <Tabs value={historyTab} onChange={(e, v) => setHistoryTab(v)}>
                        <Tab label="Транзакции" />
                        <Tab label="Бонусы" />
                    </Tabs>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Дата</TableCell>
                                    <TableCell>Описание</TableCell>
                                    <TableCell align="right">Сумма</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {historyTab === 0 ? transactionHistory.map((t, i) => (
                                    <TableRow key={i}>
                                        <TableCell>{new Date(t.createdAt).toLocaleString()}</TableCell>
                                        <TableCell>{t.description} <Chip label={t.mccCode} size="small" variant="outlined" sx={{ml:1}}/></TableCell>
                                        <TableCell align="right" sx={{color: t.amount > 0 ? 'green' : 'black', fontWeight: 'bold'}}>
                                            {t.description.includes('Пополнение') || t.description.includes('P2P_IN') ? '+' : '-'}
                                            {t.amount} BYN
                                        </TableCell>
                                    </TableRow>
                                )) : bonusHistory.map((b, i) => (
                                    <TableRow key={i}>
                                        <TableCell>{new Date(b.date).toLocaleString()}</TableCell>
                                        <TableCell>{b.description}</TableCell>
                                        <TableCell align="right" sx={{color: b.amount > 0 ? 'green' : 'red'}}>
                                            {b.amount > 0 ? '+' : ''}{b.amount} {b.type === 'POINTS' ? 'б' : 'BYN'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}

            {}
            <Dialog open={!!modalType} onClose={() => setModalType(null)} fullWidth maxWidth="xs">
                <DialogTitle>
                    {modalType === 'profile' && 'Обновить данные профиля'}
                    {modalType === 'topup' && 'Пополнение карты'}
                    {modalType === 'p2p' && 'Перевод средств'}
                    {modalType === 'pay_loan' && 'Оплата кредита'}
                    {modalType === 'convert' && 'Обмен баллов'}
                </DialogTitle>
                <DialogContent>
                    {msg && <Alert severity={msg.type} sx={{mb: 2}}>{msg.text}</Alert>}

                    {modalType === 'profile' && (
                        <>
                            <TextField
                                label="Ежемесячный доход (BYN)" type="number" fullWidth margin="dense"
                                value={newIncome} onChange={e => setNewIncome(e.target.value)}
                            />
                            <Typography variant="caption" color="textSecondary" sx={{mt:2, display:'block'}}>
                                Дата начала работы (влияет на стаж):
                            </Typography>
                            <TextField
                                type="date" fullWidth margin="dense"
                                value={employmentDate} onChange={e => setEmploymentDate(e.target.value)}
                            />
                        </>
                    )}

                    {modalType === 'convert' && (
                        <TextField
                            label="Сумма баллов" type="number" fullWidth margin="dense"
                            value={amount} onChange={e => setAmount(e.target.value)}
                            helperText={`Доступно: ${data.pointsBalance}`}
                        />
                    )}

                    {(modalType === 'topup' || modalType === 'p2p' || modalType === 'pay_loan') && (
                        <>
                            {modalType === 'p2p' && (
                                <TextField
                                    label="Номер карты получателя" fullWidth margin="dense"
                                    value={receiverCard} onChange={e => setReceiverCard(e.target.value)}
                                />
                            )}
                            {modalType === 'pay_loan' && (
                                <TextField select fullWidth margin="dense" label="С какой карты платить" value={selectedCardId || ''} onChange={(e) => setSelectedCardId(e.target.value)}>
                                    {activeCards.map(c => (
                                        <MenuItem key={c.id} value={c.id}>
                                            ****{c.cardNumber.slice(-4)} ({c.balance})
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                            <TextField
                                label="Сумма (BYN)" type="number" fullWidth margin="dense"
                                value={amount} onChange={e => setAmount(e.target.value)}
                            />
                        </>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setModalType(null)}>Отмена</Button>
                    <Button variant="contained" onClick={handleAction}>Подтвердить</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default DashboardPage;