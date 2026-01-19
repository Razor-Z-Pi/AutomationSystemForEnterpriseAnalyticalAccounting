<?php
class Project {
    private $conn;
    private $table = "projects";

    public $id;
    public $name;
    public $department_id;
    public $start_date;
    public $end_date;
    public $budget;
    public $status;

    public function __construct($db) {
        $this -> conn = $db;
    }

    public function read() {
        $query = "
            SELECT p.*, d.name as department_name 
            FROM " . $this -> table . " p
            LEFT JOIN departments d ON p.department_id = d.id
            ORDER BY p.status, p.start_date DESC
        ";
        $stmt = $this -> conn -> prepare($query);
        $stmt->execute();
        return $stmt;
    }

    public function getProjectExpenses($project_id) {
        $query = "
            SELECT 
                SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
                SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses
            FROM financial_operations 
            WHERE project_id = :project_id
        ";
        $stmt = $this -> conn -> prepare($query);
        $stmt -> bindParam(':project_id', $project_id);
        $stmt -> execute();
        return $stmt -> fetch(PDO::FETCH_ASSOC);
    }
}
?>