import { CurrencyPipe } from '@angular/common';
import { Component, Input, computed, signal } from '@angular/core';
import { Employee } from '../../core/models/employee.model';

@Component({
  selector: 'app-summary-cards',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card-elevated p-3 h-100 d-flex align-items-center justify-content-between">
          <div>
            <div class="text-secondary small fw-medium mb-1">Active Employees</div>
            <div class="h4 fw-bold mb-0 text-dark">{{ totalActive() }}</div>
          </div>
          <div class="rounded-3 p-3 bg-primary-subtle text-primary">
            <i class="bi bi-people-fill fs-4"></i>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card-elevated p-3 h-100 d-flex align-items-center justify-content-between">
          <div>
            <div class="text-secondary small fw-medium mb-1">Departments</div>
            <div class="h4 fw-bold mb-0 text-dark">{{ departmentCount() }}</div>
          </div>
          <div class="rounded-3 p-3 bg-info-subtle text-info">
            <i class="bi bi-diagram-3-fill fs-4"></i>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card-elevated p-3 h-100 d-flex align-items-center justify-content-between">
          <div>
            <div class="text-secondary small fw-medium mb-1">Joined This Year</div>
            <div class="h4 fw-bold mb-0 text-dark">{{ joinedThisYear() }}</div>
          </div>
          <div class="rounded-3 p-3 bg-success-subtle text-success">
            <i class="bi bi-calendar-check-fill fs-4"></i>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card-elevated p-3 h-100 d-flex align-items-center justify-content-between">
          <div>
            <div class="text-secondary small fw-medium mb-1">Avg. Reported Salary</div>
            <div class="h4 fw-bold mb-0 text-dark">
              @if (averageSalary() !== null) {
                {{ averageSalary() | currency:'USD':'symbol':'1.0-0' }}
              } @else {
                —
              }
            </div>
          </div>
          <div class="rounded-3 p-3 bg-warning-subtle text-warning">
            <i class="bi bi-cash-stack fs-4"></i>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SummaryCardsComponent {
  private readonly employeesSignal = signal<Employee[]>([]);

  @Input()
  set employees(value: Employee[]) {
    this.employeesSignal.set(value ?? []);
  }

  readonly totalActive = computed(() => this.employeesSignal().length);

  readonly departmentCount = computed(() => {
    const depts = new Set(
      this.employeesSignal()
        .map(e => e.department.trim().toLowerCase())
        .filter(Boolean)
    );
    return depts.size;
  });

  readonly joinedThisYear = computed(() => {
    const currentYear = new Date().getFullYear().toString();
    return this.employeesSignal().filter(e => e.joiningDate?.startsWith(currentYear)).length;
  });

  readonly averageSalary = computed(() => {
    const salaries = this.employeesSignal()
      .map(e => e.salary)
      .filter((s): s is number => typeof s === 'number' && s > 0);
    if (salaries.length === 0) {
      return null;
    }
    const sum = salaries.reduce((acc, val) => acc + val, 0);
    return sum / salaries.length;
  });
}
