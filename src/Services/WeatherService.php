<?php
namespace App\Services;

class WeatherService {
    // Usaremos la API pública de Open-Meteo que no requiere API Key
    private $baseUrl = "https://api.open-meteo.com/v1/forecast";

    public function getCurrentWeather($lat = -34.61, $lon = -58.38) {
        $url = "{$this->baseUrl}?latitude={$lat}&longitude={$lon}&current_weather=true";
        
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
        curl_setopt($ch, CURLOPT_TIMEOUT, 10);
        $response = curl_exec($ch);
        $httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpcode >= 200 && $httpcode < 300) {
            return json_decode($response, true);
        }
        return null;
    }
}
