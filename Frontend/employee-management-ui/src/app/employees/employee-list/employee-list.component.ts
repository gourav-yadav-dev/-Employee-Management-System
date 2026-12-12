import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Employee } from '../../core/models/employee.model';
import { SummaryCardsComponent } from '../../dashboard/summary-cards/summary-cards.component';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    DatePipe,
    SummaryCardsComponent,
    LoadingSpinnerComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss'
})
export class EmployeeListComponent implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly toastService = inject(ToastService);

  readonly employees = signal<Employee[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly searchTerm = signal('');
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);

  readonly employeeToDelete = signal<Employee | null>(null);
  readonly isDeleting = signal(false);

  readonly filteredEmployees = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const list = this.employees();
    if (!term) {
      return list;
    }
    return list.filter(emp =>
      emp.id.toString().includes(term) ||
      emp.employeeName.toLowerCase().includes(term) ||
      emp.email.toLowerCase().includes(term) ||
      emp.mobileNumber.toLowerCase().includes(term) ||
      emp.department.toLowerCase().includes(term) ||
      emp.designation.toLowerCase().includes(term)
    );
  });

  readonly totalPages = computed(() => {
    const count = this.filteredEmployees().length;
    return Math.max(1, Math.ceil(count / this.pageSize()));
  });

  readonly paginatedEmployees = computed(() => {
    const safePage = Math.min(this.currentPage(), this.totalPages());
    const start = (safePage - 1) * this.pageSize();
    return this.filteredEmployees().slice(start, start + this.pageSize());
  });

  readonly pageNumbers = computed(() => {
    return Array.from({ length: this.totalPages() }, (_, idx) => idx + 1);
  });

  readonly showingRange = computed(() => {
    const total = this.filteredEmployees().length;
    if (total === 0) {
      return { start: 0, end: 0, total: 0 };
    }
    const safePage = Math.min(this.currentPage(), this.totalPages());
    const start = (safePage - 1) * this.pageSize() + 1;
    const end = Math.min(safePage * this.pageSize(), total);
    return { start, end, total };
  });

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.employeeService.getAllEmployees().subscribe({
      next: response => {
        this.isLoading.set(false);
        if (response.success) {
          this.employees.set(response.data ?? []);
          this.currentPage.set(1);
        } else {
          const msg = response.message || 'Failed to load employees.';
          this.errorMessage.set(msg);
          this.toastService.showError(msg);
        }
      },
      error: err => {
        this.isLoading.set(false);
        const msg = EmployeeService.extractErrorMessage(err, 'Failed to fetch employees.');
        this.errorMessage.set(msg);
        this.toastService.showError(msg);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.currentPage.set(1);
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(Number(size));
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  openDeleteConfirm(employee: Employee): void {
    this.employeeToDelete.set(employee);
  }

  closeDeleteConfirm(): void {
    if (!this.isDeleting()) {
      this.employeeToDelete.set(null);
    }
  }

  confirmDelete(): void {
    const target = this.employeeToDelete();
    if (!target) {
      return;
    }

    this.isDeleting.set(true);
    this.employeeService.deleteEmployee(target.id).subscribe({
      next: response => {
        this.isDeleting.set(false);
        this.employeeToDelete.set(null);
        if (response.success) {
          this.toastService.showSuccess(
            `${target.employeeName} (ID #${target.id}) was deleted successfully.`,
            'Employee Deleted'
          );
          this.loadEmployees();
        } else {
          this.toastService.showError(response.message || 'Could not delete employee.');
        }
      },
      error: err => {
        this.isDeleting.set(false);
        this.employeeToDelete.set(null);
        const msg = EmployeeService.extractErrorMessage(err, 'Failed to delete employee.');
        this.toastService.showError(msg);
      }
    });
  }
}
