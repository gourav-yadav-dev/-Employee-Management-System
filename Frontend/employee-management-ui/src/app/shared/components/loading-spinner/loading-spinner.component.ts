import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div class="d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
      <div class="spinner-border text-primary mb-3" role="status" style="width: 2.25rem; height: 2.25rem;">
        <span class="visually-hidden">Loading...</span>
      </div>
      <div class="small fw-medium">{{ message }}</div>
    </div>
  `
})
export class LoadingSpinnerComponent {
  @Input() message = 'Loading...';
}
