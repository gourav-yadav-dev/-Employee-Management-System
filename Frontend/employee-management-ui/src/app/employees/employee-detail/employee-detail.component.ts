import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Employee } from '../../core/models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, CurrencyPipe, LoadingSpinnerComponent],
  templateUrl: './employee-detail.component.html',
  styleUrl: './employee-detail.component.scss'
})
export class EmployeeDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly employeeService = inject(EmployeeService);
  private readonly toastService = inject(ToastService);

  readonly employee = signal<Employee | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);

    if (!idParam || !Number.isInteger(id) || id <= 0) {
      this.isLoading.set(false);
      this.errorMessage.set('Invalid employee ID.');
      return;
    }

    this.employeeService.getEmployeeById(id).subscribe({
      next: response => {
        this.isLoading.set(false);
        if (response.success && response.data) {
          this.employee.set(response.data);
        } else {
          this.errorMessage.set(response.message || 'Employee not found.');
        }
      },
      error: err => {
        this.isLoading.set(false);
        const msg = EmployeeService.extractErrorMessage(err, 'Unable to load employee details.');
        this.errorMessage.set(msg);
        this.toastService.showError(msg);
      }
    });
  }
}
