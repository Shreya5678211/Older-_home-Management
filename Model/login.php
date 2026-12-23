<?php
require __DIR__ . "/../Controller/session.php";
require __DIR__ . "/db.php";

$error = "";
$role = "";
$email = "";
$remember = false;

// COOKIE 2: if the user chose "Remember me" last time, fill in the role and email again
if ($_SERVER["REQUEST_METHOD"] != "POST" && isset($_COOKIE["remember_email"])) {
    $email = $_COOKIE["remember_email"];
    $role = $_COOKIE["remember_role"] ?? "";
    $remember = true;
}

if (isset($_GET["expired"])) {
    $error = "Your session expired. Please log in again.";
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $role = $_POST["role"] ?? "";
    $email = strtolower(trim($_POST["email"] ?? ""));
    $password = $_POST["password"] ?? "";
    $remember = isset($_POST["remember"]);

    if ($role === "" || $email === "" || $password === "") {
        $error = "Please fill in all fields.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = "Please enter a valid email address.";
    } else {
        $stmt = $conn->prepare("SELECT name, password_hash FROM users WHERE email = ? AND role = ?");
        $stmt->bind_param("ss", $email, $role);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();

      
        if ($row && password_verify($password, $row["password_hash"])) {
            session_regenerate_id(true);
            $_SESSION["user"] = $row["name"];
            $_SESSION["email"] = $email;
            $_SESSION["role"] = $role;
            $_SESSION["last_activity"] = time();

            // COOKIE 2: remember the role and email for 30 days (the password is never put in a cookie)
            if ($remember) {
                setcookie("remember_email", $email, cookie_options(30));
                setcookie("remember_role", $role, cookie_options(30));
            } else {
                forget_cookie("remember_email");
                forget_cookie("remember_role");
            }

            // COOKIE 3: remember when this user logged in, so the dashboard can show the previous login time
            $lastKey = "last_login_" . md5($email);
            $_SESSION["previous_login"] = isset($_COOKIE[$lastKey]) ? (int) $_COOKIE[$lastKey] : 0;
            setcookie($lastKey, (string) time(), cookie_options(365));

            header("Location: dashboard.php");
            exit;
        }
        $error = "Email, password, or user type is incorrect.";
    }
}

function selected($value, $current) {
    return $value === $current ? " selected" : "";
}
