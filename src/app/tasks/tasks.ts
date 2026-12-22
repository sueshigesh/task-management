
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task, TaskService } from '../services/task.service';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.scss'
})
export class Tasks implements OnInit {

  searchTaskName = '';
  searchStatus = '';

  tasks = signal<Task[]>([]);

  // 登録フォームの表示・非表示
  showForm = false;

  // 新規登録データ
  newTask: Omit<Task, 'id'> = {
    taskName: '',
    assignee: '',
    dueDate: '',
    status: 'NOT_STARTED',
    description: ''
  };

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  // APIからタスク一覧を取得
  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks.set(data);
        console.log('取得したタスク:', data);
      },
      error: (error) => {
        console.error('タスク取得エラー:', error);
      }
    });
  }

  // 検索結果
  get filteredTasks(): Task[] {
    return this.tasks().filter(task => {
      const matchName =
        task.taskName.includes(this.searchTaskName);

      const matchStatus =
        this.searchStatus === '' ||
        task.status === this.searchStatus;

      return matchName && matchStatus;
    });
  }

  // ステータスの日本語変換
  getStatusName(status: string): string {
    switch (status) {
      case 'NOT_STARTED':
        return '未着手';
      case 'IN_PROGRESS':
        return '進行中';
      case 'COMPLETED':
        return '完了';
      default:
        return status;
    }
  }

  // 登録フォームを表示
  openForm(): void {
    this.showForm = true;
  }

  // 登録処理
  createTask(): void {
    this.taskService.createTask(this.newTask).subscribe({
      next: (createdTask) => {
        alert('タスクを登録しました。');

        this.showForm = false;

        this.newTask = {
          taskName: '',
          assignee: '',
          dueDate: '',
          status: 'NOT_STARTED',
          description: ''
        };

        this.loadTasks();
      },
      error: (error) => {
        console.error('登録エラー:', error);
        alert('タスク登録に失敗しました。');
      }
    });
  }
}
