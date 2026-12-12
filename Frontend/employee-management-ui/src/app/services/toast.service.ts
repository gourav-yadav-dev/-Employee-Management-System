import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: number;
  type: ToastType;
  title: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<ToastMessage[]>([]);

  showSuccess(message: string, title = 'Success'): void {
    this.addToast('success', title, message);
  }

  showError(message: string, title = 'Error'): void {
    this.addToast('error', title, message);
  }

  showWarning(message: string, title = 'Warning'): void {
    this.addToast('warning', title, message);
  }

  showInfo(message: string, title = 'Info'): void {
    this.addToast('info', title, message);
  }

  dismiss(id: number): void {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }

  private addToast(type: ToastType, title: string, message: string): void {
    const id = this.nextId++;
    this.toasts.update(list => [...list, { id, type, title, message }]);
    setTimeout(() => this.dismiss(id), 4500);
  }
}
