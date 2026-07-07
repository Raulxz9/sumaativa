<?php
namespace App\Controllers;

use App\Repositories\UserRepository;
use App\Models\User;
use App\Utils\JwtUtil;

class AuthController {
    private $userRepo;

    public function __construct() {
        $this->userRepo = new UserRepository();
    }

    public function register() {
        $data = json_decode(file_get_contents("php://input"), true);

        if (empty($data['name']) || empty($data['email']) || empty($data['password'])) {
            http_response_code(400);
            echo json_encode(["message" => "Faltan datos requeridos."]);
            return;
        }

        if ($this->userRepo->findByEmail($data['email'])) {
            http_response_code(409);
            echo json_encode(["message" => "El correo ya está registrado."]);
            return;
        }

        $user = new User([
            'name' => htmlspecialchars(strip_tags($data['name'])),
            'email' => htmlspecialchars(strip_tags($data['email'])),
            'password' => password_hash($data['password'], PASSWORD_BCRYPT)
        ]);

        if ($this->userRepo->create($user)) {
            http_response_code(201);
            echo json_encode(["message" => "Usuario registrado con éxito."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Error al registrar usuario."]);
        }
    }

    public function login() {
        $data = json_decode(file_get_contents("php://input"), true);

        if (empty($data['email']) || empty($data['password'])) {
            http_response_code(400);
            echo json_encode(["message" => "Faltan credenciales."]);
            return;
        }

        $user = $this->userRepo->findByEmail($data['email']);

        if ($user && password_verify($data['password'], $user->password)) {
            $token = JwtUtil::generate(['id' => $user->id, 'email' => $user->email]);
            echo json_encode([
                "message" => "Login exitoso",
                "token" => $token,
                "user" => [
                    "id" => $user->id,
                    "name" => $user->name,
                    "email" => $user->email
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Credenciales inválidas."]);
        }
    }
}
