import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { AdminLayoutComponent } from './dashboard/admin-layout/admin-layout.component';
import { EmployeeDetailComponent } from './employees/employee-detail/employee-detail.component';
import { EmployeeFormComponent } from './employees/employee-form/employee-form.component';
import { EmployeeListComponent } from './employees/employee-list/employee-list.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard]
  },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'employees', pathMatch: 'full' },
      { path: 'employees', component: EmployeeListComponent },
      { path: 'employees/add', component: EmployeeFormComponent },
      { path: 'employees/edit/:id', component: EmployeeFormComponent },
      { path: 'employees/view/:id', component: EmployeeDetailComponent }
    ]
  },
  { path: '**', redirectTo: 'employees' }
];
