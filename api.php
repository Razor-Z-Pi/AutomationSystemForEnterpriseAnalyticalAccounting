<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'config/database.php';
require_once 'models/Department.php';
require_once 'models/Project.php';
require_once 'models/Employee.php';
require_once 'models/Analytics.php';

$database = new Database();
$db = $database -> getConnection();

$action = $_GET['action'] ?? 'dashboard';

switch($action) {
    case 'departments':
        $department = new Department($db);
        $stmt = $department -> getBudgetInfo();
        $result = $stmt -> fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($result);
        break;

    case 'projects':
        $project = new Project($db);
        $stmt = $project->read();
        $projects = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Добавляем информацию о расходах для каждого проекта
        foreach($projects as &$proj) {
            $expenses = $project -> getProjectExpenses($proj['id']);
            $proj['spent'] = $expenses['total_expenses'] ?? 0;
            $proj['earned'] = $expenses['total_income'] ?? 0;
            $proj['balance'] = $proj['budget'] - $proj['spent'];
            $proj['profit'] = $proj['earned'] - $proj['spent'];
        }
        
        echo json_encode($projects);
        break;

    case 'employees':
        $employee = new Employee($db);
        $stmt = $employee -> read();
        $result = $stmt -> fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($result);
        break;

    case 'department-stats':
        $employee = new Employee($db);
        $stmt = $employee -> getDepartmentStats();
        $result = $stmt -> fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($result);
        break;

    case 'dashboard':
    default:
        $analytics = new Analytics($db);
        $stats = $analytics -> getDashboardStats();
        echo json_encode($stats);
        break;
}
?>