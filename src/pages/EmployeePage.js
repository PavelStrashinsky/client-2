import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import {
    Container, Paper, Typography, Tabs, Tab, Box, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Button, Chip,
    Dialog, DialogTitle, DialogContent, DialogContentText, TextField, DialogActions,
    Alert, Grid
} from '@mui/material';

const EmployeePage = () => {
    const [pendingApps, setPendingApps] = useState([]);
    const [clients, setClients] = useState([]);
    const [tab, setTab] = useState(0);

    const [openDialog, setOpenDialog] = useState(false);
    const [selectedApp, setSelectedApp] = useState(null);
    const [finalLimit, setFinalLimit] = useState('');
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            const appRes = await api.get('/employee/applications/pending');
            setPendingApps(appRes.data);
            const cliRes = await api.get('/employee/clients');
            setClients(cliRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleOpenApprove = (app) => {
        setSelectedApp(app);
        setFinalLimit(app.approvedMaxLimit);
        setError('');
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedApp(null);
    };

    const handleConfirmApprove = async () => {
        if (!selectedApp) return;
        if (Number(finalLimit) > selectedApp.approvedMaxLimit || Number(finalLimit) < selectedApp.approvedMinLimit) {
            setError(`Лимит должен быть от ${selectedApp.approvedMinLimit} до ${selectedApp.approvedMaxLimit}`);
            return;
        }
        try {
            await api.post(`/employee/applications/${selectedApp.id}/approve`, { finalLimit: Number(finalLimit) });
            handleCloseDialog();
            fetchData();
        } catch (err) {
            setError(err.response?.data || "Ошибка сервера");
        }
    };

    const handleReject = async (id) => {
        if(!window.confirm("Отклонить заявку?")) return;
        try {
            await api.post(`/employee/applications/${id}/reject`);
            fetchData();
        } catch (err) {
            alert("Ошибка");
        }
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 4 }}>
            <Typography variant="h4" gutterBottom fontWeight="bold">
                Рабочее место сотрудника
            </Typography>

            <Paper sx={{ mt: 2 }}>
                <Tabs value={tab} onChange={(e, v) => setTab(v)} indicatorColor="primary">
                    <Tab label="Заявки (Ожидают)" />
                    <Tab label="База клиентов" />
                </Tabs>

                <Box sx={{ p: 2 }}>
                    {tab === 0 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>ID</TableCell>
                                        <TableCell>Клиент</TableCell>
                                        <TableCell>Запрос</TableCell>
                                        <TableCell>Доход / Стаж</TableCell>
                                        <TableCell>Скорбалл</TableCell>
                                        <TableCell>Диапазон системы</TableCell>
                                        <TableCell>Действия</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {pendingApps.length === 0 ? (
                                        <TableRow><TableCell colSpan={7} align="center">Нет новых заявок</TableCell></TableRow>
                                    ) : (
                                        pendingApps.map(app => (
                                            <TableRow key={app.id}>
                                                <TableCell>{app.id}</TableCell>
                                                {}
                                                <TableCell>{app.clientName}</TableCell>
                                                <TableCell>{app.requestedLimit} BYN</TableCell>
                                                <TableCell>
                                                    {app.clientIncome} BYN / {app.workExperienceYears} лет
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label={app.calculatedScore} color={app.calculatedScore >= 40 ? 'success' : 'warning'} />
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                                    {app.approvedMinLimit} - {app.approvedMaxLimit} BYN
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        color="success" variant="contained" size="small"
                                                        onClick={() => handleOpenApprove(app)} sx={{ mr: 1 }}
                                                    >
                                                        Решение
                                                    </Button>
                                                    <Button
                                                        color="error" variant="outlined" size="small"
                                                        onClick={() => handleReject(app.id)}
                                                    >
                                                        Отказ
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {tab === 1 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>ID</TableCell>
                                        <TableCell>ФИО</TableCell>
                                        <TableCell>Паспорт</TableCell>
                                        <TableCell>Класс риска</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {clients.map(c => (
                                        <TableRow key={c.id}>
                                            <TableCell>{c.id}</TableCell>
                                            <TableCell>{c.fullName}</TableCell>
                                            <TableCell>{c.passport}</TableCell>
                                            <TableCell><Chip label={c.riskClass} size="small" /></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Box>
            </Paper>

            <Dialog open={openDialog} onClose={handleCloseDialog}>
                <DialogTitle>Принятие решения по заявке #{selectedApp?.id}</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Система рекомендовала лимит:
                        <b> {selectedApp?.approvedMinLimit} - {selectedApp?.approvedMaxLimit} BYN</b>.
                        <br/>
                        Введите финальную сумму лимита.
                    </DialogContentText>
                    <TextField
                        autoFocus margin="dense" label="Финальный лимит" type="number" fullWidth variant="standard"
                        value={finalLimit} onChange={(e) => setFinalLimit(e.target.value)}
                    />
                    {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Отмена</Button>
                    <Button onClick={handleConfirmApprove} variant="contained" color="success">Подтвердить</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default EmployeePage;