<?php
require_once __DIR__ . '/../vendor/autoload.php';

use App\Utils\Router;

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: OPTIONS,GET,POST,PUT,DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$router = new Router();

$router->add('POST', '/api/register', ['App\Controllers\AuthController', 'register']);
$router->add('POST', '/api/login', ['App\Controllers\AuthController', 'login']);
$router->add('GET', '/api/weather', ['App\Controllers\WeatherController', 'getWeather']);

$router->add('GET', '/api/tasks', ['App\Controllers\TaskController', 'index']);
$router->add('POST', '/api/tasks', ['App\Controllers\TaskController', 'create']);
$router->add('PUT', '/api/tasks/{id}', ['App\Controllers\TaskController', 'updateStatus']);
$router->add('DELETE', '/api/tasks/{id}', ['App\Controllers\TaskController', 'delete']);

// Despachar la ruta
$router->dispatch($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
