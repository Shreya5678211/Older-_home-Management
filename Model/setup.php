<?php

mysqli_report(MYSQLI_REPORT_OFF);

$conn = @new mysqli("localhost", "root", "");
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error . ". Start MySQL in the XAMPP Control Panel first.");
}

$conn->query("CREATE DATABASE IF NOT EXISTS oldershome CHARACTER SET utf8mb4");
$conn->select_db("oldershome");
$conn->set_charset("utf8mb4");

$tables = array(
    "users" => "CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(20) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL
    )",
    "residents" => "CREATE TABLE IF NOT EXISTS residents (
        id VARCHAR(40) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        age INT NOT NULL DEFAULT 0,
        gender VARCHAR(20) NOT NULL DEFAULT '',
        room VARCHAR(20) NOT NULL DEFAULT '',
        phone VARCHAR(30) NOT NULL DEFAULT '',
        status VARCHAR(20) NOT NULL DEFAULT '',
        sort_order INT NOT NULL DEFAULT 0
    )",
    "staff" => "CREATE TABLE IF NOT EXISTS staff (
        id VARCHAR(40) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT '',
        email VARCHAR(150) NOT NULL DEFAULT '',
        phone VARCHAR(30) NOT NULL DEFAULT '',
        sort_order INT NOT NULL DEFAULT 0
    )",
    "rooms" => "CREATE TABLE IF NOT EXISTS rooms (
        id VARCHAR(40) PRIMARY KEY,
        number VARCHAR(20) NOT NULL,
        type VARCHAR(30) NOT NULL DEFAULT '',
        capacity INT NOT NULL DEFAULT 1,
        status VARCHAR(20) NOT NULL DEFAULT '',
        sort_order INT NOT NULL DEFAULT 0
    )",
    "checkups" => "CREATE TABLE IF NOT EXISTS checkups (
        id VARCHAR(40) PRIMARY KEY,
        resident VARCHAR(100) NOT NULL DEFAULT '',
        doctor VARCHAR(100) NOT NULL DEFAULT '',
        checkup_date DATE NULL,
        notes TEXT NULL,
        status VARCHAR(20) NOT NULL DEFAULT '',
        sort_order INT NOT NULL DEFAULT 0
    )",
    "payments" => "CREATE TABLE IF NOT EXISTS payments (
        id VARCHAR(40) PRIMARY KEY,
        resident VARCHAR(100) NOT NULL DEFAULT '',
        amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        due_date DATE NULL,
        status VARCHAR(20) NOT NULL DEFAULT '',
        sort_order INT NOT NULL DEFAULT 0
    )",
    "activity" => "CREATE TABLE IF NOT EXISTS activity (
        id VARCHAR(40) PRIMARY KEY,
        activity_date DATE NULL,
        category VARCHAR(50) NOT NULL DEFAULT '',
        details TEXT NULL,
        status VARCHAR(20) NOT NULL DEFAULT '',
        sort_order INT NOT NULL DEFAULT 0
    )"
);

foreach ($tables as $name => $sql) {
    if (!$conn->query($sql)) {
        die("Could not create table $name: " . $conn->error);
    }
}


function seed($conn, $table, $columns, $rows) {
    $count = $conn->query("SELECT COUNT(*) AS c FROM `$table`")->fetch_assoc();
    if ((int) $count["c"] > 0) {
        return;
    }
    $names = implode(", ", array_map(function ($c) { return "`$c`"; }, $columns)) . ", sort_order";
    $marks = implode(", ", array_fill(0, count($columns) + 1, "?"));
    $stmt = $conn->prepare("INSERT INTO `$table` ($names) VALUES ($marks)");
    $types = str_repeat("s", count($columns)) . "i";
    foreach ($rows as $i => $row) {
        $values = array_merge($row, array($i));
        $stmt->bind_param($types, ...$values);
        $stmt->execute();
    }
}

function day($offset) {
    return date("Y-m-d", strtotime(($offset >= 0 ? "+" : "") . $offset . " day"));
}

// Demo users (passwords are stored as hashes, never as plain text)
$demoUsers = array(
    array("System Administrator", "admin",  "admin@oldershome.com",   "admin123"),
    array("Shadman Hasan",        "doctor", "shadman@oldershome.com", "doctor123"),
    array("joy",                  "staff",  "joy@oldershome.com",     "joy123"),
    array("shreya",               "family", "shreya@oldershome.com",  "shreya123")
);
$stmt = $conn->prepare("INSERT IGNORE INTO users (name, role, email, password_hash) VALUES (?, ?, ?, ?)");
foreach ($demoUsers as $u) {
    $hash = password_hash($u[3], PASSWORD_DEFAULT);
    $stmt->bind_param("ssss", $u[0], $u[1], $u[2], $hash);
    $stmt->execute();
}

// Sample records
seed($conn, "residents", array("id", "name", "age", "gender", "room", "phone", "status"), array(
    array("r-101", "Amina Begum",   78, "Female", "101", "01711-123456", "Active"),
    array("r-102", "Abdul Karim",   82, "Male",   "102", "01822-234567", "Active"),
    array("r-103", "Fatema Khatun", 74, "Female", "103", "01933-345678", "Active"),
    array("r-104", "Rafiqul Islam", 80, "Male",   "201", "01644-456789", "Active")
));
seed($conn, "staff", array("id", "name", "role", "email", "phone"), array(
    array("s-101", "Dr. Sarah Ahmed",   "Doctor",    "dr.sarah@oldershome.com", "01700-111222"),
    array("s-102", "Dr. Mahmud Hasan",  "Doctor",    "mahmud@oldershome.com",   "01700-333444"),
    array("s-103", "Rina Akter",        "Nurse",     "rina@oldershome.com",     "01800-555666"),
    array("s-104", "Kamal Hossain",     "Caregiver", "kamal@oldershome.com",    "01900-777888")
));
seed($conn, "rooms", array("id", "number", "type", "capacity", "status"), array(
    array("room-101", "101", "Single", 1, "Occupied"),
    array("room-102", "102", "Single", 1, "Occupied"),
    array("room-103", "103", "Double", 2, "Occupied"),
    array("room-201", "201", "Single", 1, "Occupied"),
    array("room-202", "202", "Double", 2, "Available"),
    array("room-203", "203", "Shared", 3, "Available")
));
seed($conn, "checkups", array("id", "resident", "doctor", "checkup_date", "notes", "status"), array(
    array("c-101", "Amina Begum",   "Dr. Sarah Ahmed",  day(0), "Routine health checkup",  "Completed"),
    array("c-102", "Abdul Karim",   "Dr. Mahmud Hasan", day(1), "Blood pressure follow-up", "Pending"),
    array("c-103", "Fatema Khatun", "Dr. Sarah Ahmed",  day(2), "General consultation",     "Pending")
));
seed($conn, "payments", array("id", "resident", "amount", "due_date", "status"), array(
    array("p-101", "Amina Begum",   "12000", day(5),  "Paid"),
    array("p-102", "Abdul Karim",   "12000", day(0),  "Pending"),
    array("p-103", "Fatema Khatun", "10000", day(-3), "Overdue")
));
seed($conn, "activity", array("id", "activity_date", "category", "details", "status"), array(
    array("a-101", day(0),  "Health Checkup", "Routine checkup completed for Amina Begum",        "Completed"),
    array("a-102", day(-1), "Visit Request",  "Family visit request received for Abdul Karim",    "Pending"),
    array("a-103", day(-2), "Payment",        "Monthly payment recorded for Amina Begum",         "Completed")
));

echo "Setup complete. Database 'oldershome' is ready.<br>";
echo "Demo accounts: admin@oldershome.com / admin123, shadman@oldershome.com / doctor123, ";
echo "joy@oldershome.com / joy123, shreya@oldershome.com / shreya123<br>";
echo "<a href='../View/login.php'>Go to login page</a>";
