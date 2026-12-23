<?php

require __DIR__ . "/../Controller/session.php";
require __DIR__ . "/db.php";

header("Content-Type: application/json");
check_login(true);  

$permissions = role_permissions($_SESSION["role"] ?? "");  


$schema = array(
    "residents" => array("table" => "residents", "fields" => array(
        "name" => array("name", "s"), "age" => array("age", "i"), "gender" => array("gender", "s"),
        "room" => array("room", "s"), "phone" => array("phone", "s"), "status" => array("status", "s"))),
    "staff" => array("table" => "staff", "fields" => array(
        "name" => array("name", "s"), "role" => array("role", "s"),
        "email" => array("email", "s"), "phone" => array("phone", "s"))),
    "rooms" => array("table" => "rooms", "fields" => array(
        "number" => array("number", "s"), "type" => array("type", "s"),
        "capacity" => array("capacity", "i"), "status" => array("status", "s"))),
    "checkups" => array("table" => "checkups", "fields" => array(
        "resident" => array("resident", "s"), "doctor" => array("doctor", "s"),
        "date" => array("checkup_date", "date"), "notes" => array("notes", "s"), "status" => array("status", "s"))),
    "payments" => array("table" => "payments", "fields" => array(
        "resident" => array("resident", "s"), "amount" => array("amount", "d"),
        "dueDate" => array("due_date", "date"), "status" => array("status", "s"))),
    "activity" => array("table" => "activity", "fields" => array(
        "date" => array("activity_date", "date"), "category" => array("category", "s"),
        "details" => array("details", "s"), "status" => array("status", "s")))
);

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    if ($_SERVER["REQUEST_METHOD"] === "POST") {
       
        $input = json_decode(file_get_contents("php://input"), true);
        if (!is_array($input)) {
            http_response_code(400);
            echo json_encode(array("error" => "Invalid JSON"));
            exit;
        }

        $conn->begin_transaction();

        foreach ($schema as $key => $def) {
            if ($permissions[$key] !== "edit") { continue; }   
            $table = $def["table"];
            $rows = (isset($input[$key]) && is_array($input[$key])) ? array_values($input[$key]) : array();

            
            $columns = array();
            $types = "s";
            foreach ($def["fields"] as $field) {
                $columns[] = $field[0];
                $types .= ($field[1] === "date") ? "s" : $field[1];
            }
            $types .= "i";
            $names = "id, " . implode(", ", array_map(function ($c) { return "`$c`"; }, $columns)) . ", sort_order";
            $marks = implode(", ", array_fill(0, count($columns) + 2, "?"));
            $updates = implode(", ", array_map(function ($c) { return "`$c` = VALUES(`$c`)"; }, $columns)) . ", sort_order = VALUES(sort_order)";
            $stmt = $conn->prepare("INSERT INTO `$table` ($names) VALUES ($marks) ON DUPLICATE KEY UPDATE $updates");

            $keepIds = array();
            foreach ($rows as $position => $row) {
                if (!is_array($row)) { continue; }
                $id = substr((string) ($row["id"] ?? ""), 0, 40);
                if ($id === "") { continue; }

                $values = array($id);
                foreach ($def["fields"] as $jsName => $field) {
                    $value = $row[$jsName] ?? "";
                    if ($field[1] === "i") {
                        $value = (int) $value;
                    } elseif ($field[1] === "d") {
                        $value = (float) $value;
                    } elseif ($field[1] === "date") {
                        $value = ($value === "" || $value === null) ? null : substr((string) $value, 0, 10);
                    } else {
                        $value = substr((string) $value, 0, 5000);
                    }
                    $values[] = $value;
                }
                $values[] = (int) $position;
                $stmt->bind_param($types, ...$values);
                $stmt->execute();
                $keepIds[] = $id;
            }
            $stmt->close();

            
            if (count($keepIds) === 0) {
                $conn->query("DELETE FROM `$table`");
            } else {
                $marks = implode(", ", array_fill(0, count($keepIds), "?"));
                $del = $conn->prepare("DELETE FROM `$table` WHERE id NOT IN ($marks)");
                $del->bind_param(str_repeat("s", count($keepIds)), ...$keepIds);
                $del->execute();
                $del->close();
            }
        }

        $conn->commit();
        echo json_encode(array("ok" => true));
        exit;
    }

   
    $output = array();
    foreach ($schema as $key => $def) {
        if ($permissions[$key] === "none") {   
            $output[$key] = array();
            continue;
        }
        $select = array("id");
        foreach ($def["fields"] as $jsName => $field) {
            $select[] = "`" . $field[0] . "` AS `" . $jsName . "`";
        }
        $result = $conn->query("SELECT " . implode(", ", $select) . " FROM `" . $def["table"] . "` ORDER BY sort_order ASC");
        $list = array();
        while ($row = $result->fetch_assoc()) {
            foreach ($def["fields"] as $jsName => $field) {
                if ($field[1] === "i") {
                    $row[$jsName] = (int) $row[$jsName];
                } elseif ($field[1] === "d") {
                    $row[$jsName] = (float) $row[$jsName];
                } elseif ($row[$jsName] === null) {
                    $row[$jsName] = "";
                }
            }
            $list[] = $row;
        }
        $output[$key] = $list;
    }
    echo json_encode($output);

} catch (Exception $e) {
    if ($_SERVER["REQUEST_METHOD"] === "POST") {
        try { $conn->rollback(); } catch (Exception $ignored) {}
    }
    http_response_code(500);
    echo json_encode(array("error" => "Database error. Open setup.php once to create the tables."));
}
