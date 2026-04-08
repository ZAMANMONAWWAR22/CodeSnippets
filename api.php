<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, DELETE");

// Database Configuration - Apne XAMPP/WAMP ke according set karein
$host = 'localhost';
$db   = 'snippet_manager';
$user = 'root';
$pass = ''; // Default XAMPP password usually empty hota hai

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die(json_encode(["error" => "Database Connection Failed: " . $e->getMessage()]));
}

$action = $_GET['action'] ?? '';

if ($action === 'get') {
    // Sabhi snippets fetch karne ke liye
    $stmt = $pdo->query("SELECT * FROM snippets ORDER BY created_at DESC");
    $snippets = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($snippets);

} elseif ($action === 'add' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    // Naya snippet add karne ke liye
    $data = json_decode(file_get_contents('php://input'), true);
    if (!empty($data['title']) && !empty($data['code'])) {
        $stmt = $pdo->prepare("INSERT INTO snippets (title, code, language, area) VALUES (?, ?, ?, ?)");
        $stmt->execute([$data['title'], $data['code'], $data['language'], $data['area']]);
        echo json_encode(["success" => true, "id" => $pdo->lastInsertId()]);
    } else {
        echo json_encode(["error" => "Title and Code are required."]);
    }

} elseif ($action === 'delete' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    // Snippet delete karne ke liye
    $data = json_decode(file_get_contents('php://input'), true);
    if (isset($data['id'])) {
        $stmt = $pdo->prepare("DELETE FROM snippets WHERE id = ?");
        $stmt->execute([$data['id']]);
        echo json_encode(["success" => true]);
    }

} elseif ($action === 'copy' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    // Copy counter badhane ke liye
    $data = json_decode(file_get_contents('php://input'), true);
    if (isset($data['id'])) {
        $stmt = $pdo->prepare("UPDATE snippets SET copies = copies + 1 WHERE id = ?");
        $stmt->execute([$data['id']]);
        echo json_encode(["success" => true]);
    }

} else {
    echo json_encode(["error" => "Invalid API action"]);
}
?>