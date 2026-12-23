<?php

date_default_timezone_set("Asia/Dhaka");

// COOKIE 1: the session cookie (PHPSESSID). PHP uses it to recognise the logged-in user.
// httponly = JavaScript cannot read it, samesite = it is not sent from other websites.
session_set_cookie_params(array("lifetime" => 0, "path" => "/", "httponly" => true, "samesite" => "Lax"));
session_start();

// Options for the cookies we create ourselves with setcookie()
function cookie_options($days) {
    return array("expires" => time() + $days * 86400, "path" => "/", "httponly" => true, "samesite" => "Lax");
}

// Delete a cookie (set it to a time in the past)
function forget_cookie($name) {
    setcookie($name, "", array("expires" => time() - 3600, "path" => "/"));
}


define("SESSION_TIMEOUT", 1800);   
function deny($asJson, $expired) {
    if ($asJson) {
        http_response_code(401);
        header("Content-Type: application/json");
        echo json_encode(array("error" => "Not logged in", "expired" => $expired));
    } else {
        header("Location: login.php" . ($expired ? "?expired=1" : ""));
    }
    exit;
}

function check_login($asJson) {
    if (!isset($_SESSION["user"])) {
        deny($asJson, false);
    }
    if (time() - $_SESSION["last_activity"] > SESSION_TIMEOUT) {
        session_unset();
        session_destroy();
        deny($asJson, true);
    }
    $_SESSION["last_activity"] = time();   
}


function role_permissions($role) {
    $matrix = array(
        "admin"  => array("residents" => "edit", "staff" => "edit", "rooms" => "edit", "checkups" => "edit", "payments" => "edit", "reports" => "view"),
        "doctor" => array("residents" => "view", "staff" => "view", "rooms" => "view", "checkups" => "edit", "payments" => "none", "reports" => "none"),
        "staff"  => array("residents" => "edit", "staff" => "view", "rooms" => "edit", "checkups" => "view", "payments" => "none", "reports" => "none"),
        "family" => array("residents" => "view", "staff" => "none", "rooms" => "none", "checkups" => "view", "payments" => "view", "reports" => "none")
    );
    $none = array("residents" => "none", "staff" => "none", "rooms" => "none", "checkups" => "none", "payments" => "none", "reports" => "none");
    $p = isset($matrix[$role]) ? $matrix[$role] : $none;

    $p["overview"] = "view";   
    $p["activity"] = in_array("edit", $p, true) ? "edit" : "view";
    return $p;
}
