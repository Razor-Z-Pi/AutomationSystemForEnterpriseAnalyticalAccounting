<?php
class Employee {
    private $conn;
    private $table = "employees";

    public $id;
    public $name;
    public $position;
    public $department_id;
    public $salary;
    public $hire_date;

    public function __construct($db) {
        $this -> conn = $db;
    }

    public function read() {
        $query = "
            SELECT e.*, d.name as department_name 
            FROM " . $this->table . " e
            LEFT JOIN departments d ON e.department_id = d.id
            ORDER BY e.department_id, e.name
        ";
        $stmt = $this -> conn -> prepare($query);
        $stmt -> execute();
        return $stmt;
    }

    public function getDepartmentStats() {
        $query = "
            SELECT 
                d.name as department,
                COUNT(e.id) as employee_count,
                SUM(e.salary) as total_salary
            FROM departments d
            LEFT JOIN employees e ON d.id = e.department_id
            GROUP BY d.id
            ORDER BY d.name
        ";
        $stmt = $this -> conn -> prepare($query);
        $stmt -> execute();
        return $stmt;
    }
}
?>