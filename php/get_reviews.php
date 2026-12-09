<?php
header("Content-Type: application/json; charset=utf-8");
session_start();

if (empty($_SESSION["is_admin"])) {
    http_response_code(403);
    echo json_encode(["success" => false, "error" => "Доступ запрещён"], JSON_UNESCAPED_UNICODE);
    exit;
}

$file = __DIR__ . "/../data/reviews.json";
$reviews = [];

if (file_exists($file)) {
    $decoded = json_decode(file_get_contents($file), true);
    if (is_array($decoded)) $reviews = $decoded;
}

echo json_encode(["success" => true, "reviews" => $reviews], JSON_UNESCAPED_UNICODE);