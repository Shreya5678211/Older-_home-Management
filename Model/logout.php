<?php
require __DIR__ . "/../Controller/session.php";

session_unset();
session_destroy();

// Also delete the session cookie (PHPSESSID) from the browser
$params = session_get_cookie_params();
setcookie(session_name(), "", array("expires" => time() - 3600, "path" => $params["path"], "httponly" => true, "samesite" => "Lax"));

// The "remember me" cookies are kept on purpose, so the login form is filled in next time.

header("Location: ../View/login.php");
exit;
