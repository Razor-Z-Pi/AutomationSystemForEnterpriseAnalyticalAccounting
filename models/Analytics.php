<?php
class Analytics {
    private $conn;
    private $table = "analytics";

    public function __construct($db) {
        $this -> conn = $db;
    }

    public function getDashboardStats() {
        $stats = [];
        
        // Общая статистика
        $query = "
            SELECT 
                (SELECT SUM(amount) FROM financial_operations WHERE type = 'income') as total_income,
                (SELECT SUM(amount) FROM financial_operations WHERE type = 'expense') as total_expenses,
                (SELECT COUNT(*) FROM projects WHERE status = 'active') as active_projects,
                (SELECT COUNT(*) FROM employees) as total_employees,
                (SELECT SUM(budget) FROM projects) as total_project_budget,
                (SELECT SUM(budget) FROM departments) as total_department_budget
        ";
        $stmt = $this -> conn -> prepare($query);
        $stmt -> execute();
        $stats['overall'] = $stmt -> fetch(PDO::FETCH_ASSOC);

        // Статистика по проектам
        $query = "
            SELECT 
                p.name as project_name,
                d.name as department_name,
                p.budget,
                p.status,
                COALESCE(SUM(CASE WHEN fo.type = 'expense' THEN fo.amount ELSE 0 END), 0) as spent,
                COALESCE(SUM(CASE WHEN fo.type = 'income' THEN fo.amount ELSE 0 END), 0) as earned
            FROM projects p
            LEFT JOIN departments d ON p.department_id = d.id
            LEFT JOIN financial_operations fo ON p.id = fo.project_id
            GROUP BY p.id
            ORDER BY p.status, p.name
        ";
        $stmt = $this -> conn -> prepare($query);
        $stmt -> execute();
        $stats['projects'] = $stmt -> fetchAll(PDO::FETCH_ASSOC);

        // Ежемесячная статистика
        $query = "
            SELECT 
                DATE_FORMAT(operation_date, '%Y-%m') as month,
                SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
                SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
            FROM financial_operations
            GROUP BY DATE_FORMAT(operation_date, '%Y-%m')
            ORDER BY month DESC
            LIMIT 6
        ";
        $stmt = $this -> conn -> prepare($query);
        $stmt -> execute();
        $stats['monthly'] = $stmt -> fetchAll(PDO::FETCH_ASSOC);

        return $stats;
    }
}
?>