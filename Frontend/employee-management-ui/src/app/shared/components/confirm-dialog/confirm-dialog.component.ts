import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (visible) {
      <div class="modal-backdrop fade show" style="z-index: 1050;"></div>
      <div
        class="modal fade show d-block"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        style="z-index: 1055;">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg rounded-3">
            <div class="modal-header border-bottom-0 pb-1">
              <div class="d-flex align-items-center gap-2">
                <span class="badge rounded-circle p-2" [class]="danger ? 'bg-danger-subtle text-danger' : 'bg-primary-subtle text-primary'">
                  <i class="bi" [class]="danger ? 'bi-exclamation-triangle-fill' : 'bi-question-circle-fill'"></i>
                </span>
                <h5 class="modal-title fw-semibold mb-0">{{ title }}</h5>
              </div>
              <button
                type="button"
                class="btn-close"
                aria-label="Close"
                [disabled]="busy"
                (click)="cancelled.emit()">
              </button>
            </div>
            <div class="modal-body text-secondary pt-2">
              <p class="mb-0">{{ message }}</p>
            </div>
            <div class="modal-footer border-top-0 pt-1">
              <button
                type="button"
                class="btn btn-outline-secondary px-3"
                [disabled]="busy"
                (click)="cancelled.emit()">
                {{ cancelText }}
              </button>
              <button
                type="button"
                class="btn px-3"
                [class]="danger ? 'btn-danger' : 'btn-primary'"
                [disabled]="busy"
                (click)="confirmed.emit()">
                @if (busy) {
                  <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                }
                {{ confirmText }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmText = 'Confirm';
  @Input() cancelText = 'Cancel';
  @Input() danger = true;
  @Input() busy = false;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
