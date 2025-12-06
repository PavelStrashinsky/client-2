import React, { useState, useEffect } from 'react';
import {
    Container, Typography, Button, Card, CardContent,
    Grid, Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
import axios from 'axios';

const PlanningPage = () => {
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState('');
    const [recommendation, setRecommendation] = useState(null);

    // Загружаем список задач при открытии страницы
    useEffect(() => {
        // Замени '/api/tasks' на свой реальный URL контроллера
        axios.get('http://localhost:8080/api/tasks')
            .then(res => setTasks(res.data))
            .catch(err => console.error(err));
    }, []);

    // Кнопка "Подобрать сотрудника"
    const handleGetRecommendation = () => {
        axios.get(`http://localhost:8080/api/planning/recommend/${selectedTask}`)
            .then(res => setRecommendation(res.data))
            .catch(err => alert("Ошибка при поиске сотрудника"));
    };

    // Кнопка "Назначить"
    const handleAssign = () => {
        axios.post(`http://localhost:8080/api/planning/assign`, {
            taskId: selectedTask,
            employeeId: recommendation.id
        }).then(() => alert("Успешно назначено!"))
            .catch(err => alert("Ошибка"));
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Typography variant="h4" gutterBottom>
                Планирование ресурсов (AI Balance)
            </Typography>

            <Card sx={{ p: 2 }}>
                <CardContent>
                    <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>Выберите задачу</InputLabel>
                        <Select
                            value={selectedTask}
                            label="Выберите задачу"
                            onChange={(e) => setSelectedTask(e.target.value)}
                        >
                            {tasks.map(task => (
                                <MenuItem key={task.id} value={task.id}>
                                    {task.name} (Сложность: {task.complexity})
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Button variant="contained" onClick={handleGetRecommendation} disabled={!selectedTask}>
                        Найти исполнителя
                    </Button>
                </CardContent>
            </Card>

            {recommendation && (
                <Card sx={{ mt: 3, bgcolor: '#e3f2fd' }}>
                    <CardContent>
                        <Typography variant="h6">Рекомендованный сотрудник:</Typography>
                        <Typography variant="h5" color="primary">
                            {recommendation.firstName} {recommendation.lastName}
                        </Typography>
                        <Typography>Должность: {recommendation.position}</Typography>

                        <Button
                            variant="contained"
                            color="success"
                            sx={{ mt: 2 }}
                            onClick={handleAssign}
                        >
                            Назначить на задачу
                        </Button>
                    </CardContent>
                </Card>
            )}
        </Container>
    );
};

export default PlanningPage;
