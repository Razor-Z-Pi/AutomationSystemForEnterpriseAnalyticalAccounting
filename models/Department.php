<?php
class Department {
    private $conn;
    private $table = "departments";

    public $id;
    public $name;
    public $budget;

    public function __construct($db) {
        $this -> conn = $db;
    }

    public function read() {
        $query = "SELECT * FROM " . $this -> table . " ORDER BY name";
        $stmt = $this -> conn -> prepare($query);
        $stmt -> execute();
        return $stmt;
    }

    public function getBudgetInfo() {
        $query = "
            SELECT 
                d.*,
                COUNT(p.id) as project_count,
                SUM(p.budget) as total_project_budget
            FROM " . $this->table . " d
            LEFT JOIN projects p ON d.id = p.department_id
            GROUP BY d.id
        ";
        $stmt = $this -> conn -> prepare($query);
        $stmt -> execute();
        return $stmt;
    }
}
?>