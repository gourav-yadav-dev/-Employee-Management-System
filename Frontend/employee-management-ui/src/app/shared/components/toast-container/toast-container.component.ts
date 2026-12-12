import { Component, inject } from '@angular/core';
import { ToastService, ToastType } from '../../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1090;">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast show border-0 shadow-sm mb-2"
          [class]="toastClass(toast.type)"
          role="alert"
          aria-live="assertive"
          aria-atomic="true">
          <div class="d-flex align-items-start p-3">
            <i class="bi fs-5 me-2 mt-1" [class]="iconClass(toast.type)"></i>
            <div class="flex-grow-1">
              <div class="fw-semibold small">{{ toast.title }}</div>
              <div class="small opacity-90">{{ toast.message }}</div>
            </div>
            <button
              type="button"
              class="btn-close btn-close-white ms-2"
              aria-label="Close"
              (click)="toastService.dismiss(toast.id)">
            </button>
          </div>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);

  toastClass(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'bg-success text-white';
      case 'error':
        return 'bg-danger text-white';
      case 'warning':
        return 'bg-warning text-dark';
      default:
        return 'bg-primary text-white';
    }
  }

  iconClass(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'bi-check-circle-fill';
      case 'error':
        return 'bi-exclamation-octagon-fill';
      case 'warning':
        return 'bi-exclamation-triangle-fill';
      default:
        return 'bi-info-circle-fill';
    }
  }
}
