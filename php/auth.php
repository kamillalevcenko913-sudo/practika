<?php
header("Content-Type: application/json; charset=utf-8");
session_start();

$ADMIN_PASSWORD = "Cream777";

$raw = file_get_contents("php://input");
$input = json_decode($raw, true);
$password = $input["password"] ?? "";

if ($password === $ADMIN_PASSWORD) {
    $_SESSION["is_admin"] = true;
    echo json_encode(["success" => true], JSON_UNESCAPED_UNICODE);
} else {
    echo json_encode(["success" => false, "error" => "Неверный пароль"], JSON_UNESCAPED_UNICODE);
}