import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import {
    Container, Typography, Paper, Tabs, Tab, Box, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Button, TextField,
    Switch, FormControlLabel, Chip, Grid, Alert, Snackbar, Card, CardContent,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, List, ListItem, ListItemText, ListItemSecondaryAction
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import SettingsIcon from '@mui/icons-material/Settings';
import LoyaltyIcon from '@mui/icons-material/Loyalty';
import EditIcon from '@mui/icons-material/Edit';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import GavelIcon from '@mui/icons-material/Gavel';

const AdminPage = () => {
    const [users, setUsers] = useState([]);
    const [rules, setRules] = useState([]);
    const [params, setParams] = useState([]);
    const [applications, setApplications] = useState([]);

    const [newRule, setNewRule] = useState({ mccCode: '', categoryName: '', cashbackRate: '', isBonusPoints: false });

    const [tab, setTab] = useState(0);
    const [notification, setNotification] = useState({ open: false, msg: '', type: 'success' });

    const [openUserModal, setOpenUserModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [clientData, setClientData] = useState(null);
    const [userCards, setUserCards] = useState([]);

    const [openApproveDialog, setOpenApproveDialog] = useState(false);
    const [selectedApp, setSelectedApp] = useState(null);
    const [finalLimit, setFinalLimit] = useState('');

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [uRes, rRes, pRes, aRes] = await Promise.all([
                api.get('/admin/users'),
                api.get('/admin/loyalty'),
                api.get('/admin/params'),
                api.get('/admin/applications')
            ]);
            setUsers(uRes.data);
            setRules(rRes.data);
            setParams(pRes.data);
            setApplications(aRes.data);
        } catch (err) {
            console.error(err);
            showNotify('Ошибка загрузки данных', 'error');
        }
    };

    const showNotify = (msg, type = 'success') => {
        setNotification({ open: true, msg, type });
    };

    const handleToggleUserBlock = async (id) => {
        try { await api.post(`/admin/users/${id}/toggle-block`); showNotify('Статус пользователя изменен'); fetchData(); } catch (e) { showNotify('Ошибка', 'error'); }
    };

    const handleOpenEditUser = async (user) => {
        setEditingUser(user);
        setClientData(null);
        setUserCards([]);
        setOpenUserModal(true);
        if (user.role === 'CLIENT') {
            try {
                const [cRes, cardsRes] = await Promise.all([
                    api.get(`/admin/users/${user.id}/client`),
                    api.get(`/admin/users/${user.id}/cards`)
                ]);
                setClientData(cRes.data);
                setUserCards(cardsRes.data);
            } catch (e) { console.error("Client profile error"); }
        }
    };

    const handleSaveClientData = async () => {
        try { await api.put(`/admin/users/${editingUser.id}/client`, clientData); showNotify('Данные сохранены'); setOpenUserModal(false); } catch (e) { showNotify('Ошибка сохранения', 'error'); }
    };

    const handleToggleCard = async (cardId) => {
        try {
            await api.post(`/admin/cards/${cardId}/toggle`);
            setUserCards(prev => prev.map(c => c.id === cardId ? {...c, status: c.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'} : c));
            showNotify('Статус карты изменен');
        } catch (e) { showNotify('Ошибка', 'error'); }
    };

    const handleOpenApprove = (app) => {
        setSelectedApp(app);
        setFinalLimit(app.requestedLimit);
        setOpenApproveDialog(true);
    };

    const handleConfirmApprove = async () => {
        try {
            await api.post(`/employee/applications/${selectedApp.id}/approve`, { finalLimit: Number(finalLimit) });
            setOpenApproveDialog(false);
            showNotify('Кредит одобрен и выдан');
            fetchData();
        } catch (e) {
            showNotify('Ошибка: ' + (e.response?.data || e.message), 'error');
        }
    };

    const handleApproveUser = async (id) => { try { await api.post(`/admin/users/${id}/approve`); showNotify('Пользователь активирован'); fetchData(); } catch (e) { showNotify('Ошибка', 'error'); } };
    const handleAddRule = async (e) => { e.preventDefault(); try { await api.post('/admin/loyalty', newRule); setNewRule({ mccCode: '', categoryName: '', cashbackRate: '', isBonusPoints: false }); showNotify('Правило добавлено'); fetchData(); } catch (e) { showNotify('Ошибка', 'error'); } };
    const handleDeleteRule = async (id) => { if(!window.confirm('Удалить?')) return; try { await api.delete(`/admin/loyalty/${id}`); showNotify('Удалено'); fetchData(); } catch (e) { showNotify('Ошибка', 'error'); } };
    const handleParamChange = (key, value) => { setParams(params.map(p => p.paramKey === key ? { ...p, paramValue: value } : p)); };
    const handleSaveParam = async (param) => { try { await api.post('/admin/params', param); showNotify('Сохранено'); } catch (e) { showNotify('Ошибка', 'error'); } };
    const handleDownloadReport = () => { api.get('/admin/applications/export', { responseType: 'blob' }).then((r) => { const url = window.URL.createObjectURL(new Blob([r.data])); const link = document.createElement('a'); link.href = url; link.setAttribute('download', 'report.csv'); document.body.appendChild(link); link.click(); }); };

    const stats = {
        totalUsers: users.length,
        totalApps: applications.length,
        approvedApps: applications.filter(a => a.status === 'APPROVED').length,
        pendingApps: applications.filter(a => a.status === 'PENDING').length,
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" fontWeight="bold">Панель Администратора</Typography>
                <Button variant="outlined" onClick={handleDownloadReport}>📥 Скачать отчет</Button>
            </Box>

            <Paper sx={{ width: '100%' }}>
                <Tabs value={tab} onChange={(e, v) => setTab(v)} indicatorColor="primary" textColor="primary">
                    <Tab label="Дашборд" icon={<DashboardIcon/>} iconPosition="start"/>
                    <Tab label="Пользователи" icon={<PeopleIcon/>} iconPosition="start"/>
                    <Tab label="Лояльность" icon={<LoyaltyIcon/>} iconPosition="start"/>
                    <Tab label="Системные параметры" icon={<SettingsIcon/>} iconPosition="start"/>
                </Tabs>

                <Box p={3}>
                    {}
                    {tab === 0 && (
                        <>
                            <Grid container spacing={3} mb={4}>
                                <Grid item xs={3}><Card sx={{bgcolor:'#eff6ff'}}><CardContent><Typography color="textSecondary">Пользователи</Typography><Typography variant="h4" fontWeight="bold">{stats.totalUsers}</Typography></CardContent></Card></Grid>
                                <Grid item xs={3}><Card sx={{bgcolor:'#f0fdf4'}}><CardContent><Typography color="textSecondary">Выдано кредитов</Typography><Typography variant="h4" fontWeight="bold" color="success.main">{stats.approvedApps}</Typography></CardContent></Card></Grid>
                                <Grid item xs={3}><Card sx={{bgcolor:'#fefce8'}}><CardContent><Typography color="textSecondary">Ожидают</Typography><Typography variant="h4" fontWeight="bold" color="warning.main">{stats.pendingApps}</Typography></CardContent></Card></Grid>
                                <Grid item xs={3}><Card sx={{bgcolor:'#fef2f2'}}><CardContent><Typography color="textSecondary">Всего заявок</Typography><Typography variant="h4" fontWeight="bold">{stats.totalApps}</Typography></CardContent></Card></Grid>
                            </Grid>

                            <Typography variant="h6" gutterBottom>Все заявки на кредит</Typography>
                            <TableContainer component={Paper} variant="outlined">
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>ID</TableCell>
                                            <TableCell>Клиент</TableCell>
                                            <TableCell>Запрос</TableCell>
                                            <TableCell>Срок</TableCell>
                                            <TableCell>Скорбалл</TableCell>
                                            <TableCell>Одобрено</TableCell>
                                            <TableCell>Статус</TableCell>
                                            <TableCell>Действия</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {applications.map(app => (
                                            <TableRow key={app.id}>
                                                <TableCell>{app.id}</TableCell>
                                                <TableCell>{app.clientName}</TableCell>
                                                <TableCell>{app.requestedLimit} BYN</TableCell>
                                                <TableCell>{app.termMonths} мес.</TableCell>
                                                <TableCell><Chip label={app.calculatedScore} size="small" /></TableCell>
                                                <TableCell>{app.finalApprovedLimit || '-'}</TableCell>
                                                <TableCell>
                                                    <Chip label={app.status} color={app.status === 'APPROVED' ? 'success' : app.status === 'PENDING' ? 'warning' : 'error'} size="small"/>
                                                </TableCell>
                                                <TableCell>
                                                    {app.status === 'PENDING' && (
                                                        <Button
                                                            size="small" variant="contained" color="success"
                                                            startIcon={<GavelIcon/>}
                                                            onClick={() => handleOpenApprove(app)}
                                                        >
                                                            Решение
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}

                    {}
                    {tab === 1 && (
                        <TableContainer>
                            <Table>
                                <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Логин</TableCell><TableCell>Роль</TableCell><TableCell>Статус</TableCell><TableCell>Действия</TableCell></TableRow></TableHead>
                                <TableBody>{users.map(u => (
                                    <TableRow key={u.id}>
                                        <TableCell>{u.id}</TableCell><TableCell><b>{u.username}</b></TableCell><TableCell><Chip label={u.role} size="small"/></TableCell>
                                        <TableCell><Chip label={u.enabled ? 'Активен' : 'Блок'} color={u.enabled ? 'success' : 'error'} size="small"/></TableCell>
                                        <TableCell>
                                            <Button size="small" onClick={() => handleToggleUserBlock(u.id)} color={u.enabled ? 'error' : 'success'}>{u.enabled ? 'Блок' : 'Разблок'}</Button>
                                            <Button size="small" onClick={() => handleOpenEditUser(u)} startIcon={<EditIcon/>}>Ред.</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}</TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {}
                    {tab === 2 && (
                        <Grid container spacing={4}>
                            <Grid item xs={4}>
                                <Paper variant="outlined" sx={{p:2, bgcolor:'#f8fafc'}}>
                                    <Typography variant="h6">Новое правило</Typography>
                                    <Box component="form" onSubmit={handleAddRule} display="flex" flexDirection="column" gap={2} mt={2}>
                                        <TextField label="MCC" value={newRule.mccCode} onChange={e=>setNewRule({...newRule,mccCode:e.target.value})} required size="small"/>
                                        <TextField label="Категория" value={newRule.categoryName} onChange={e=>setNewRule({...newRule,categoryName:e.target.value})} required size="small"/>
                                        <TextField label="Ставка (0.01)" type="number" inputProps={{step:"0.0001"}} value={newRule.cashbackRate} onChange={e=>setNewRule({...newRule,cashbackRate:e.target.value})} size="small"/>
                                        <FormControlLabel control={<Switch checked={newRule.isBonusPoints} onChange={e=>setNewRule({...newRule,isBonusPoints:e.target.checked})}/>} label="Баллы"/>
                                        <Button type="submit" variant="contained">Добавить</Button>
                                    </Box>
                                </Paper>
                            </Grid>
                            <Grid item xs={8}>
                                <TableContainer><Table size="small"><TableHead><TableRow><TableCell>MCC</TableCell><TableCell>Категория</TableCell><TableCell>Тип</TableCell><TableCell></TableCell></TableRow></TableHead>
                                    <TableBody>{rules.map(r=>(<TableRow key={r.id}><TableCell>{r.mccCode}</TableCell><TableCell>{r.categoryName}</TableCell><TableCell>{r.isBonusPoints?'Баллы':`Кешбэк ${r.cashbackRate*100}%`}</TableCell><TableCell><Button color="error" size="small" onClick={()=>handleDeleteRule(r.id)}>X</Button></TableCell></TableRow>))}</TableBody></Table></TableContainer>
                            </Grid>
                        </Grid>
                    )}

                    {}
                    {tab === 3 && (
                        <TableContainer component={Paper} variant="outlined">
                            <Table><TableHead><TableRow><TableCell>Ключ</TableCell><TableCell>Значение</TableCell><TableCell>Описание</TableCell><TableCell>Действие</TableCell></TableRow></TableHead>
                                <TableBody>{params.map(p=>(<TableRow key={p.paramKey}><TableCell><b>{p.paramKey}</b></TableCell>
                                    <TableCell><TextField fullWidth size="small" value={p.paramValue} onChange={e=>handleParamChange(p.paramKey,e.target.value)}/></TableCell>
                                    <TableCell>{p.description}</TableCell><TableCell><Button size="small" variant="contained" onClick={()=>handleSaveParam(p)}>Сохранить</Button></TableCell></TableRow>))}</TableBody></Table>
                        </TableContainer>
                    )}
                </Box>
            </Paper>

            {}
            <Dialog open={openUserModal} onClose={() => setOpenUserModal(false)} fullWidth maxWidth="sm">
                <DialogTitle>Редактирование: {editingUser?.username}</DialogTitle>
                <DialogContent>
                    {editingUser?.role === 'CLIENT' && clientData ? (
                        <Box display="flex" flexDirection="column" gap={2} mt={1}>
                            <TextField label="ФИО" value={clientData.fullName} onChange={e => setClientData({...clientData, fullName: e.target.value})} fullWidth/>
                            <TextField label="Паспорт" value={clientData.passport} onChange={e => setClientData({...clientData, passport: e.target.value})} fullWidth/>
                            <TextField label="Доход" type="number" value={clientData.monthlyIncome} onChange={e => setClientData({...clientData, monthlyIncome: e.target.value})} fullWidth/>

                            <Typography variant="h6" mt={2}>Карты пользователя</Typography>
                            {userCards.length === 0 ? <Typography color="textSecondary">Карт нет</Typography> : (
                                <List>
                                    {userCards.map(c => (
                                        <ListItem key={c.id} disablePadding sx={{mb:1}}>
                                            <CreditCardIcon sx={{mr:2, color: 'text.secondary'}}/>
                                            <ListItemText primary={c.cardNumber} secondary={`Статус: ${c.status}`} />
                                            <ListItemSecondaryAction>
                                                <Button size="small" variant="outlined" color={c.status === 'ACTIVE' ? 'error' : 'success'} onClick={() => handleToggleCard(c.id)}>
                                                    {c.status === 'ACTIVE' ? 'Блок' : 'Разблок'}
                                                </Button>
                                            </ListItemSecondaryAction>
                                        </ListItem>
                                    ))}
                                </List>
                            )}
                        </Box>
                    ) : (
                        <Typography mt={2}>Редактирование недоступно для этой роли.</Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenUserModal(false)}>Отмена</Button>
                    {editingUser?.role === 'CLIENT' && <Button onClick={handleSaveClientData} variant="contained">Сохранить</Button>}
                </DialogActions>
            </Dialog>

            {}
            <Dialog open={openApproveDialog} onClose={() => setOpenApproveDialog(false)}>
                <DialogTitle>Одобрение кредита</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Заявка #{selectedApp?.id}. Клиент просил: <b>{selectedApp?.requestedLimit} BYN</b>.
                        <br/>
                        Система рассчитала лимит: {selectedApp?.approvedMinLimit} - {selectedApp?.approvedMaxLimit} BYN.
                        <br/><br/>
                        Введите финальную сумму одобрения. Как администратор, вы можете ввести любую сумму.
                    </DialogContentText>
                    <TextField
                        autoFocus margin="dense" label="Сумма к выдаче" type="number" fullWidth variant="standard"
                        value={finalLimit} onChange={e => setFinalLimit(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenApproveDialog(false)}>Отмена</Button>
                    <Button onClick={handleConfirmApprove} color="success" variant="contained">Выдать кредит</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={notification.open} autoHideDuration={4000} onClose={() => setNotification({...notification, open: false})}>
                <Alert severity={notification.type} variant="filled">{notification.msg}</Alert>
            </Snackbar>
        </Container>
    );
};

export default AdminPage;