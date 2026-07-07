<?php
namespace App\Controllers;

use App\Services\WeatherService;
use App\Utils\JwtUtil;

class WeatherController {
    private $weatherService;

    public function __construct() {
        $this->weatherService = new WeatherService();
    }

    public function getWeather() {
        // Proteger endpoint con JWT
        $token = JwtUtil::getBearerToken();
        if (!$token || !JwtUtil::validate($token)) {
            http_response_code(401);
            echo json_encode(["message" => "No autorizado."]);
            return;
        }

        $lat = $_GET['lat'] ?? -34.61;
        $lon = $_GET['lon'] ?? -58.38;

        $weatherData = $this->weatherService->getCurrentWeather($lat, $lon);

        if ($weatherData) {
            echo json_encode(["message" => "Datos del clima obtenidos con éxito", "data" => $weatherData['current_weather']]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Error al comunicarse con el servicio de clima."]);
        }
    }
}
