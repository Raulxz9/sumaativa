<?php
namespace App\Utils;

class Router {
    private $routes = [];

    public function add($method, $path, $handler) {
        $this->routes[] = [
            'method' => $method,
            'path' => $path,
            'handler' => $handler
        ];
    }

    public function dispatch($method, $uri) {
        // Eliminar query string
        $uri = strtok($uri, '?');
        
        foreach ($this->routes as $route) {
            // Reemplazar parámetros en la ruta
            $pattern = preg_replace('/\{([a-zA-Z0-9_]+)\}/', '([a-zA-Z0-9_]+)', $route['path']);
            $pattern = "#^" . $pattern . "$#";
            
            if ($route['method'] === $method && preg_match($pattern, $uri, $matches)) {
                array_shift($matches); // Quitar coincidencia completa
                
                $handler = $route['handler'];
                if (is_array($handler)) {
                    $controllerName = $handler[0];
                    $action = $handler[1];
                    $controller = new $controllerName();
                    call_user_func_array([$controller, $action], $matches);
                    return;
                } elseif (is_callable($handler)) {
                    call_user_func_array($handler, $matches);
                    return;
                }
            }
        }
        
        http_response_code(404);
        echo json_encode(["message" => "Ruta no encontrada"]);
    }
}
