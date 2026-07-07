<?php
namespace App\Repositories;

use App\Config\Database;
use App\Models\Task;
use PDO;

class TaskRepository {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function create(Task $task) {
        $stmt = $this->db->prepare("INSERT INTO tasks (user_id, title, description) VALUES (:user_id, :title, :description)");
        $stmt->bindParam(':user_id', $task->user_id);
        $stmt->bindParam(':title', $task->title);
        $stmt->bindParam(':description', $task->description);
        return $stmt->execute();
    }

    public function findAllByUser($user_id) {
        $stmt = $this->db->prepare("SELECT * FROM tasks WHERE user_id = :user_id ORDER BY created_at DESC");
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        $tasks = [];
        while($row = $stmt->fetch()) {
            $tasks[] = new Task($row);
        }
        return $tasks;
    }

    public function updateStatus($id, $user_id, $status) {
        $stmt = $this->db->prepare("UPDATE tasks SET status = :status WHERE id = :id AND user_id = :user_id");
        $stmt->bindParam(':status', $status);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':user_id', $user_id);
        return $stmt->execute();
    }

    public function delete($id, $user_id) {
        $stmt = $this->db->prepare("DELETE FROM tasks WHERE id = :id AND user_id = :user_id");
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':user_id', $user_id);
        return $stmt->execute();
    }
}
