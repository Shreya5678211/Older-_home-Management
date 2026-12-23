<?php
require __DIR__ . "/../Controller/session.php";
require __DIR__ . "/db.php";

$error = "";
$success = "";
$name = "";
$role = "";
$email = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = trim($_POST["fullname"] ?? "");
    $role = $_POST["role"] ?? "";
    $email = strtolower(trim($_POST["email"] ?? ""));
    $password = $_POST["password"] ?? "";
    $confirm = $_POST["confirmPassword"] ?? "";

    if ($name === "" || $role === "" || $email === "" || $password === "" || $confirm === "") {
        $error = "Please complete every field.";
    } elseif (strlen($name) < 2) {
        $error = "Please enter a valid name.";
    } elseif (!in_array($role, array("family", "staff", "doctor"), true)) {
        $error = "Please choose a valid role.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = "Please enter a valid email address.";
    } elseif (strlen($password) < 6) {
        $error = "Password must contain at least 6 characters.";
    } elseif ($password !== $confirm) {
        $error = "The passwords do not match.";
    } else {
        $check = $conn->prepare("SELECT id FROM users WHERE email = ?");
        $check->bind_param("s", $email);
        $check->execute();

        if ($check->get_result()->num_rows > 0) {
            $error = "This email is already registered. Please log in.";
        } else {
            $hash = password_hash($password, PASSWORD_DEFAULT);   // never store the plain password
            $stmt = $conn->prepare("INSERT INTO users (name, role, email, password_hash) VALUES (?, ?, ?, ?)");
            $stmt->bind_param("ssss", $name, $role, $email, $hash);
            $stmt->execute();
            $success = "Account created successfully. You can now log in.";
            $name = $role = $email = "";
        }
    }
}

function selected($value, $current) {
    return $value === $current ? " selected" : "";
}
