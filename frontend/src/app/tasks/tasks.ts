
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task, TaskService, ApiError } from '../services/task.service';
import { HttpErrorResponse } from '@angular/common/http';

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

  // 編集対象のタスクID
  editingTaskId: number | null = null;

  // 登録・編集フォームのタイトル
  formTitle = 'タスク登録';

  // 登録フォームの表示・非表示
  showForm = false;

  // エラーメッセージ
  errorMessage = '';

  // 詳細エラーメッセージ
  errorDetails: string[] = [];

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

    this.editingTaskId = null;
    this.formTitle = 'タスク登録';

    this.newTask = {
      taskName: '',
      assignee: '',
      dueDate: '',
      status: 'NOT_STARTED',
      description: ''
    };

    this.showForm = true;
  }

  // 編集フォームを表示
  editTask(task: Task): void {
    this.editingTaskId = task.id;
    this.formTitle = 'タスク編集';

    this.newTask = {
      taskName: task.taskName,
      assignee: task.assignee,
      dueDate: task.dueDate,
      status: task.status,
      description: task.description ?? ''
    };

    this.showForm = true;
  }

  // 登録・更新処理
  saveTask(): void {

    // 編集モードの場合
    if (this.editingTaskId !== null) {

      this.taskService.updateTask(
        this.editingTaskId,
        this.newTask
      ).subscribe({
        next: () => {
          alert('タスクを更新しました。');
          this.loadTasks();
          this.closeForm();
        },
        error: (error: HttpErrorResponse) => {
          this.handleError(error);
        }
      });
    } else {
      // 新規登録モードの場合
      this.taskService.createTask(this.newTask).subscribe({
        next: () => {
          alert('タスクを登録しました。');
          this.loadTasks();
          this.closeForm();
        },
        error: (error: HttpErrorResponse) => {
          this.handleError(error);
        }
      }); 
    }
  }

  // タスク削除
  deleteTask(task: Task): void {

    const result = confirm(`「${task.taskName}」を削除しますか？`);
    
    // キャンセルされた場合
    if (!result) {
      return;
    }

    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        alert('タスクを削除しました。');
        this.loadTasks();
      },
      error: (error: HttpErrorResponse) => {
        this.handleError(error);
      }
    });
  }

  // フォームを閉じる
  closeForm(): void {
    this.showForm = false;
    this.editingTaskId = null;
  }

  // エラー処理
  handleError(error: HttpErrorResponse): void {

    this.errorMessage = '';
    this.errorDetails = [];

    if (error.error && typeof error.error === 'object') {

      const apiError = error.error as ApiError;

      this.errorMessage = apiError.message || 'エラーが発生しました。';
      this.errorDetails = apiError.details || [];

    } else if (error.status === 0) {

      this.errorMessage =
        'サーバーに接続できません。Spring Bootの起動状態を確認してください。';

    } else {

      this.errorMessage = 'システムエラーが発生しました。';
    }

    console.error('APIエラー:', error);
  }
}
