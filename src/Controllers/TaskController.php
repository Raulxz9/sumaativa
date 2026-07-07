<?php
namespace App\Controllers;

use App\Repositories\TaskRepository;
use App\Models\Task;
use App\Utils\JwtUtil;

class TaskController {
    private $taskRepo;

    public function __construct() {
        $this->taskRepo = new TaskRepository();
    }

    private function authenticate() {
        $token = JwtUtil::getBearerToken();
        if (!$token) {
            http_response_code(401);
            echo json_encode(["message" => "Token no proveído."]);
            exit;
        }
        $payload = JwtUtil::validate($token);
        if (!$payload) {
            http_response_code(401);
            echo json_encode(["message" => "Token inválido o expirado."]);
            exit;
        }
        return $payload;
    }

    public function index() {
        $user = $this->authenticate();
        $tasks = $this->taskRepo->findAllByUser($user['id']);
        echo json_encode($tasks);
    }

    public function create() {
        $user = $this->authenticate();
        $data = json_decode(file_get_contents("php://input"), true);

        if (empty($data['title'])) {
            http_response_code(400);
            echo json_encode(["message" => "El título es obligatorio."]);
            return;
        }

        $task = new Task([
            'user_id' => $user['id'],
            'title' => htmlspecialchars(strip_tags($data['title'])),
            'description' => isset($data['description']) ? htmlspecialchars(strip_tags($data['description'])) : null
        ]);

        if ($this->taskRepo->create($task)) {
            http_response_code(201);
            echo json_encode(["message" => "Tarea creada con éxito."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Error al crear la tarea."]);
        }
    }

    public function updateStatus($id) {
        $user = $this->authenticate();
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (empty($data['status']) || !in_array($data['status'], ['pending', 'completed'])) {
            http_response_code(400);
            echo json_encode(["message" => "Estado inválido."]);
            return;
        }

        if ($this->taskRepo->updateStatus($id, $user['id'], $data['status'])) {
            echo json_encode(["message" => "Estado actualizado."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Error al actualizar la tarea o tarea no encontrada."]);
        }
    }

    public function delete($id) {
        $user = $this->authenticate();
        
        if ($this->taskRepo->delete($id, $user['id'])) {
            echo json_encode(["message" => "Tarea eliminada."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Error al eliminar la tarea."]);
        }
    }
}
