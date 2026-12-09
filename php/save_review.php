<?php
header("Content-Type: application/json; charset=utf-8");

$dataDir = __DIR__ . "/../data";
$file = $dataDir . "/reviews.json";

if (!is_dir($dataDir)) {
    mkdir($dataDir, 0777, true);
}

$raw = file_get_contents("php://input");
$input = json_decode($raw, true);

// Повторная валидация на сервере
function fail($msg) {
    echo json_encode(["success" => false, "error" => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!$input) fail("Некорректный формат данных");

$name = trim($input["name"] ?? "");
$date = trim($input["date"] ?? "");
$category = trim($input["category"] ?? "");
$text = trim($input["text"] ?? "");
$rating = intval($input["rating"] ?? 0);

if (mb_strlen($name) < 2) fail("Имя слишком короткое");
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) fail("Неверный формат даты");
if ($date > date("Y-m-d")) fail("Дата в будущем");
$allowed = ["Сервис", "Качество товара", "Скорость работы", "ИТ-поддержка"];
if (!in_array($category, $allowed, true)) fail("Неверная категория");
if (mb_strlen($text) < 5) fail("Текст отзыва слишком короткий");
if ($rating < 1 || $rating > 5) fail("Оценка должна быть от 1 до 5");

// Чтение существующих
$reviews = [];
if (file_exists($file)) {
    $content = file_get_contents($file);
    $decoded = json_decode($content, true);
    if (is_array($decoded)) $reviews = $decoded;
}

// Новая запись
$newReview = [
    "id" => count($reviews) + 1,
    "name" => $name,
    "date" => $date,
    "category" => $category,
    "text" => $text,
    "rating" => $rating
];
$reviews[] = $newReview;

// Запись
if (file_put_contents($file, json_encode($reviews, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)) === false) {
    fail("Не удалось сохранить отзыв");
}

echo json_encode(["success" => true], JSON_UNESCAPED_UNICODE);