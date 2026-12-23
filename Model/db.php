<?php
mysqli_report(MYSQLI_REPORT_OFF);

$conn = @new mysqli("localhost", "root", "", "oldershome");

if ($conn->connect_error) {
    http_response_code(500);
    die("Connection failed: " . $conn->connect_error .
        ". Start MySQL in XAMPP and open setup.php once.");
}

$conn->set_charset("utf8mb4");
