
package task_management.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import task_management.entity.Task;
import task_management.repository.TaskRepository;

import task_management.exception.ResourceNotFoundException;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    // コンストラクタでRepositoryを受け取る
    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    // タスク一覧を取得
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    // タスク登録
    public Task createTask(Task task) {

        LocalDateTime now = LocalDateTime.now();

        task.setCreatedAt(now);
        task.setUpdatedAt(now);

        return taskRepository.save(task);
    }

    // タスク更新
    public Task updateTask(Long id, Task updateTask) {

        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("タスクが見つかりません。"));

        task.setTaskName(updateTask.getTaskName());
        task.setAssignee(updateTask.getAssignee());
        task.setDueDate(updateTask.getDueDate());
        task.setStatus(updateTask.getStatus());
        task.setDescription(updateTask.getDescription());
        task.setUpdatedAt(LocalDateTime.now());

        return taskRepository.save(task);
    }

    // タスク削除
    public void deleteTask(Long id) {

        if (!taskRepository.existsById(id)) {
            throw new ResourceNotFoundException("タスクが見つかりません。");
        }
        taskRepository.deleteById(id);
    }
}