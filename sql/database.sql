CREATE DATABASE IF NOT EXISTS digital_tech_analytics;
USE digital_tech_analytics;

-- Отделы компании
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    budget DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Проекты
CREATE TABLE projects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    department_id INT,
    start_date DATE,
    end_date DATE,
    budget DECIMAL(15,2) NOT NULL,
    status ENUM('active', 'completed', 'on_hold') DEFAULT 'active',
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- Сотрудники
CREATE TABLE employees (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    position VARCHAR(100) NOT NULL,
    department_id INT,
    salary DECIMAL(10,2) NOT NULL,
    hire_date DATE,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- Финансовые операции
CREATE TABLE financial_operations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    project_id INT,
    type ENUM('income', 'expense') NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    operation_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- Аналитические данные
CREATE TABLE analytics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,2) NOT NULL,
    period DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Вставка тестовых данных
INSERT INTO departments (name, budget) VALUES 
('Разработка', 5000000.00),
('Маркетинг', 2000000.00),
('Продажи', 3000000.00),
('Поддержка', 1000000.00);

INSERT INTO projects (name, department_id, start_date, end_date, budget, status) VALUES
('Цифровая платформа', 1, '2024-01-15', '2024-12-31', 2500000.00, 'active'),
('Мобильное приложение', 1, '2024-03-01', '2024-10-30', 1500000.00, 'active'),
('Рекламная кампания', 2, '2024-02-01', '2024-08-31', 800000.00, 'active'),
('Расширение клиентской базы', 3, '2024-01-01', '2024-12-31', 1200000.00, 'active');

INSERT INTO employees (name, position, department_id, salary, hire_date) VALUES
('Иванов Алексей', 'Ведущий разработчик', 1, 180000.00, '2022-03-15'),
('Петрова Мария', 'Frontend-разработчик', 1, 120000.00, '2023-06-10'),
('Сидоров Дмитрий', 'Маркетолог', 2, 95000.00, '2023-02-20'),
('Козлова Анна', 'Менеджер по продажам', 3, 110000.00, '2022-11-05'),
('Васильев Игорь', 'Технический специалист', 4, 85000.00, '2024-01-15');

INSERT INTO financial_operations (project_id, type, amount, category, description, operation_date) VALUES
(1, 'expense', 500000.00, 'Зарплаты', 'Зарплата команды за январь', '2024-01-31'),
(1, 'expense', 150000.00, 'Оборудование', 'Покупка серверов', '2024-01-15'),
(2, 'expense', 300000.00, 'Зарплаты', 'Зарплата разработчиков', '2024-01-31'),
(3, 'expense', 200000.00, 'Реклама', 'Контекстная реклама', '2024-01-25'),
(4, 'income', 750000.00, 'Продажи', 'Продажи за январь', '2024-01-31');

INSERT INTO analytics (metric_name, metric_value, period) VALUES
('Общий доход', 750000.00, '2024-01-31'),
('Общие расходы', 1150000.00, '2024-01-31'),
('ROI', 65.22, '2024-01-31'),
('Прибыль на сотрудника', 125000.00, '2024-01-31');