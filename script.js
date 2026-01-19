let charts = {};

// Создаем новый объект Date
const today = new Date();

// Получаем полный 4-значный год
const currentYear = today.getFullYear();

// Находим элемент по ID и вставляем в него год
document.getElementById('current-year').textContent = currentYear;

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    updateLastUpdate();
    loadDashboard();
    setInterval(updateLastUpdate, 60000); // Обновлять каждую минуту
});

// Показ секций
function showSection(sectionId) {
    // Скрыть все секции
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Показать выбранную секцию
    document.getElementById(sectionId).classList.add('active');
    
    // Обновить активную кнопку навигации
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Загрузить данные для выбранной секции
    switch(sectionId) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'projects':
            loadProjects();
            break;
        case 'departments':
            loadDepartments();
            break;
        case 'employees':
            loadEmployees();
            break;
        case 'analytics':
            loadAnalytics();
            break;
    }
}

// Загрузка дашборда
async function loadDashboard() {
    try {
        const response = await fetch('api.php?action=dashboard');
        const data = await response.json();
        
        // Обновить статистику
        const overall = data.overall;
        const profit = (overall.total_income || 0) - (overall.total_expenses || 0);
        
        document.getElementById('total-income').textContent = 
            formatCurrency(overall.total_income || 0);
        document.getElementById('total-expenses').textContent = 
            formatCurrency(overall.total_expenses || 0);
        document.getElementById('total-profit').textContent = 
            formatCurrency(profit);
        document.getElementById('active-projects').textContent = 
            overall.active_projects || 0;
        
        // Создать график по месяцам
        createMonthlyChart(data.monthly);
        
        // Обновить таблицу проектов
        updateProjectsTable(data.projects);
        
        // Загрузить данные по отделам для второго графика
        loadDepartmentDataForChart();
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showError('Ошибка загрузки данных');
    }
}

// Загрузка проектов
async function loadProjects() {
    try {
        const response = await fetch('api.php?action=projects');
        const projects = await response.json();
        
        const container = document.getElementById('projects-list');
        container.innerHTML = '';
        
        projects.forEach(project => {
            const projectCard = createProjectCard(project);
            container.appendChild(projectCard);
        });
        
    } catch (error) {
        console.error('Error loading projects:', error);
        showError('Ошибка загрузки проектов');
    }
}

// Создание карточки проекта
function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';
    
    const statusClass = `status-${project.status}`;
    const profitClass = project.profit >= 0 ? 'positive' : 'negative';
    const profitText = project.profit >= 0 ? `+${formatCurrency(project.profit)}` : formatCurrency(project.profit);
    
    card.innerHTML = `
        <div class="project-header">
            <h3 class="project-title">${project.name}</h3>
            <span class="project-status ${statusClass}">${getStatusText(project.status)}</span>
        </div>
        <div class="project-details">
            <div class="detail-item">
                <span class="detail-label">Отдел</span>
                <span class="detail-value">${project.department_name || 'Не указан'}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Бюджет</span>
                <span class="detail-value">${formatCurrency(project.budget)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Потрачено</span>
                <span class="detail-value">${formatCurrency(project.spent)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Заработано</span>
                <span class="detail-value">${formatCurrency(project.earned)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Остаток бюджета</span>
                <span class="detail-value ${project.balance >= 0 ? 'positive' : 'negative'}">${formatCurrency(project.balance)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Прибыль</span>
                <span class="detail-value ${profitClass}">${profitText}</span>
            </div>
        </div>
        <div class="project-progress">
            <div class="progress-label">
                <span>Использование бюджета:</span>
                <span>${((project.spent / project.budget) * 100).toFixed(1)}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${Math.min((project.spent / project.budget) * 100, 100)}%"></div>
            </div>
        </div>
    `;
    
    // Добавляем стили для прогресс-бара
    const style = document.createElement('style');
    style.textContent = `
        .project-progress {
            margin-top: 15px;
        }
        .progress-label {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
            font-size: 0.9rem;
            color: #666;
        }
        .progress-bar {
            height: 8px;
            background: #e9ecef;
            border-radius: 4px;
            overflow: hidden;
        }
        .progress-fill {
            height: 100%;
            background: ${(project.spent / project.budget) > 0.8 ? '#dc3545' : '#28a745'};
            transition: width 0.3s ease;
        }
        .positive { color: #28a745; }
        .negative { color: #dc3545; }
    `;
    document.head.appendChild(style);
    
    return card;
}

// Загрузка отделов
async function loadDepartments() {
    try {
        const response = await fetch('api.php?action=departments');
        const departments = await response.json();
        
        const tbody = document.getElementById('departments-body');
        tbody.innerHTML = '';
        
        departments.forEach(dept => {
            const usedPercent = dept.total_project_budget ? 
                ((dept.total_project_budget / dept.budget) * 100).toFixed(1) : 0;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${dept.name}</td>
                <td>${formatCurrency(dept.budget)}</td>
                <td>${dept.project_count || 0}</td>
                <td>${formatCurrency(dept.total_project_budget || 0)}</td>
                <td>
                    <div class="progress-text">${usedPercent}%</div>
                    <div class="progress-bar-small">
                        <div class="progress-fill" style="width: ${usedPercent}%"></div>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
        
    } catch (error) {
        console.error('Error loading departments:', error);
        showError('Ошибка загрузки отделов');
    }
}

// Загрузка сотрудников
async function loadEmployees() {
    try {
        const response = await fetch('api.php?action=employees');
        const employees = await response.json();
        
        // Загрузить статистику по отделам
        const statsResponse = await fetch('api.php?action=department-stats');
        const stats = await statsResponse.json();
        
        // Обновить общую статистику
        const totalEmployees = employees.length;
        const totalSalary = employees.reduce((sum, emp) => sum + (parseFloat(emp.salary) || 0), 0);
        
        document.getElementById('total-employees').textContent = totalEmployees;
        document.getElementById('total-salary').textContent = formatCurrency(totalSalary);
        
        // Обновить таблицу сотрудников
        const tbody = document.getElementById('employees-body');
        tbody.innerHTML = '';
        
        employees.forEach(emp => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${emp.name}</td>
                <td>${emp.position}</td>
                <td>${emp.department_name || 'Не указан'}</td>
                <td>${formatCurrency(emp.salary)}</td>
                <td>${formatDate(emp.hire_date)}</td>
            `;
            tbody.appendChild(row);
        });
        
    } catch (error) {
        console.error('Error loading employees:', error);
        showError('Ошибка загрузки сотрудников');
    }
}

// Загрузка аналитики
async function loadAnalytics() {
    try {
        // Загрузить данные для графиков
        const projectsResponse = await fetch('api.php?action=projects');
        const projects = await projectsResponse.json();
        
        const deptResponse = await fetch('api.php?action=department-stats');
        const departments = await deptResponse.json();
        
        // Создать график ROI
        createROIChart(projects);
        
        // Создать график эффективности
        createEfficiencyChart(departments);
        
        // Загрузить ключевые показатели
        loadKeyMetrics();
        
    } catch (error) {
        console.error('Error loading analytics:', error);
        showError('Ошибка загрузки аналитики');
    }
}

// Создание графика по месяцам
function createMonthlyChart(monthlyData) {
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    
    if (charts.monthlyChart) {
        charts.monthlyChart.destroy();
    }
    
    const labels = monthlyData.map(item => formatMonth(item.month)).reverse();
    const income = monthlyData.map(item => parseFloat(item.income) || 0).reverse();
    const expenses = monthlyData.map(item => parseFloat(item.expense) || 0).reverse();
    
    charts.monthlyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Доходы',
                    data: income,
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Расходы',
                    data: expenses,
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value, true);
                        }
                    }
                }
            }
        }
    });
}

// Создание графика ROI
function createROIChart(projects) {
    const ctx = document.getElementById('roiChart').getContext('2d');
    
    if (charts.roiChart) {
        charts.roiChart.destroy();
    }
    
    const profitableProjects = projects.filter(p => p.profit > 0);
    const labels = profitableProjects.map(p => p.name.substring(0, 20) + (p.name.length > 20 ? '...' : ''));
    const roiData = profitableProjects.map(p => {
        if (p.spent === 0) return 0;
        return (p.profit / p.spent) * 100;
    });
    
    charts.roiChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'ROI (%)',
                data: roiData,
                backgroundColor: roiData.map(roi => 
                    roi > 50 ? 'rgba(40, 167, 69, 0.7)' : 
                    roi > 20 ? 'rgba(255, 193, 7, 0.7)' : 
                    'rgba(220, 53, 69, 0.7)'
                ),
                borderColor: roiData.map(roi => 
                    roi > 50 ? '#28a745' : 
                    roi > 20 ? '#ffc107' : 
                    '#dc3545'
                ),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'ROI (%)'
                    }
                }
            }
        }
    });
}

// Загрузка данных по отделам для графика
async function loadDepartmentDataForChart() {
    try {
        const response = await fetch('api.php?action=departments');
        const departments = await response.json();
        createDepartmentBudgetChart(departments);
    } catch (error) {
        console.error('Error loading department data for chart:', error);
    }
}

// Создание графика бюджета отделов
function createDepartmentBudgetChart(departments) {
    const ctx = document.getElementById('departmentBudgetChart').getContext('2d');
    
    if (charts.departmentBudgetChart) {
        charts.departmentBudgetChart.destroy();
    }
    
    const labels = departments.map(d => d.name);
    const budgets = departments.map(d => parseFloat(d.budget) || 0);
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c'];
    
    charts.departmentBudgetChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: budgets,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const total = budgets.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${context.label}: ${formatCurrency(value)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Создание графика эффективности отделов
function createEfficiencyChart(departments) {
    const ctx = document.getElementById('efficiencyChart').getContext('2d');
    
    if (charts.efficiencyChart) {
        charts.efficiencyChart.destroy();
    }
    
    const labels = departments.map(d => d.department);
    const employees = departments.map(d => parseInt(d.employee_count) || 0);
    const salary = departments.map(d => parseFloat(d.total_salary) || 0);
    const avgSalary = salary.map((s, i) => employees[i] > 0 ? s / employees[i] : 0);
    
    charts.efficiencyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Количество сотрудников',
                    data: employees,
                    backgroundColor: 'rgba(102, 126, 234, 0.7)',
                    yAxisID: 'y'
                },
                {
                    label: 'Средняя зарплата',
                    data: avgSalary,
                    backgroundColor: 'rgba(40, 167, 69, 0.7)',
                    type: 'line',
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Количество сотрудников'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Средняя зарплата'
                    },
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value, true);
                        }
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        }
    });
}

// Обновление таблицы проектов
function updateProjectsTable(projects) {
    const container = document.getElementById('projects-table');
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Проект</th>
                    <th>Отдел</th>
                    <th>Статус</th>
                    <th>Бюджет</th>
                    <th>Потрачено</th>
                    <th>Прибыль</th>
                    <th>ROI</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    projects.forEach(project => {
        const roi = project.spent > 0 ? ((project.profit / project.spent) * 100).toFixed(1) : 0;
        const roiClass = roi >= 50 ? 'positive' : roi >= 20 ? 'warning' : 'negative';
        const profitClass = project.profit >= 0 ? 'positive' : 'negative';
        
        html += `
            <tr>
                <td>${project.name}</td>
                <td>${project.department_name || '-'}</td>
                <td><span class="project-status status-${project.status}">${getStatusText(project.status)}</span></td>
                <td>${formatCurrency(project.budget)}</td>
                <td>${formatCurrency(project.spent)}</td>
                <td class="${profitClass}">${formatCurrency(project.profit)}</td>
                <td class="${roiClass}">${roi}%</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Загрузка ключевых показателей
async function loadKeyMetrics() {
    try {
        const response = await fetch('api.php?action=dashboard');
        const data = await response.json();
        
        const container = document.getElementById('analytics-table');
        const overall = data.overall;
        const avgProfitPerEmployee = overall.total_employees > 0 ? 
            ((overall.total_income - overall.total_expenses) / overall.total_employees) : 0;
        const budgetUtilization = overall.total_department_budget > 0 ? 
            ((overall.total_project_budget / overall.total_department_budget) * 100).toFixed(1) : 0;
        
        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Показатель</th>
                        <th>Значение</th>
                        <th>Описание</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Рентабельность</td>
                        <td class="positive">${((overall.total_income - overall.total_expenses) / overall.total_income * 100).toFixed(1)}%</td>
                        <td>Отношение прибыли к выручке</td>
                    </tr>
                    <tr>
                        <td>Прибыль на сотрудника</td>
                        <td>${formatCurrency(avgProfitPerEmployee)}</td>
                        <td>Средняя прибыль на одного сотрудника</td>
                    </tr>
                    <tr>
                        <td>Использование бюджета</td>
                        <td>${budgetUtilization}%</td>
                        <td>Отношение бюджета проектов к бюджету отделов</td>
                    </tr>
                    <tr>
                        <td>Средняя стоимость проекта</td>
                        <td>${formatCurrency(overall.total_project_budget / (data.projects?.length || 1))}</td>
                        <td>Средний бюджет одного проекта</td>
                    </tr>
                </tbody>
            </table>
        `;
        
    } catch (error) {
        console.error('Error loading key metrics:', error);
    }
}

// Вспомогательные функции
function formatCurrency(value, short = false) {
    const num = parseFloat(value) || 0;
    if (short) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + ' млн ₽';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + ' тыс ₽';
        }
    }
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(num);
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
}

function formatMonth(monthString) {
    const [year, month] = monthString.split('-');
    const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
    return `${months[parseInt(month) - 1]} ${year}`;
}

function getStatusText(status) {
    const statusMap = {
        'active': 'Активный',
        'completed': 'Завершен',
        'on_hold': 'На паузе'
    };
    return statusMap[status] || status;
}

function updateLastUpdate() {
    const now = new Date();
    const formatted = now.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('last-update').textContent = formatted;
}

function showError(message) {
    console.error(message);
}