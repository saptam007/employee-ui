import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EmployeeService } from '../services/employee';
import { Employee } from '../models/employee';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee.html',
  styleUrls: ['./employee.less'],
})
export class EmployeeComponent implements OnInit, OnDestroy {
  public form!: FormGroup;
  public employees: Employee[] = [];
  public loading = false;
  public errorMessage = '';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService) { }

  ngOnInit(): void {
    this.initializeForm();
    this.loadEmployees();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get formControls() {
    return this.form.controls;
  }

  public onSubmit() {
    if (this.form.invalid) {
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.employeeService.create(this.form.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response) => {
          this.loading = false;
          this.employees.push(response as Employee);
          this.resetForm();
        },
        (error) => {
          this.loading = false;
          this.errorMessage = 'Error creating employee: ' + (error?.message || 'Unknown error');
          console.error('Error creating employee:', error);
        }
      );
  }

public deleteEmployee(id: number): void {
  if (!confirm('Are you sure you want to delete this employee?')) return;

  this.loading = true;
  this.errorMessage = '';
  
  this.employeeService.delete(id)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: () => {
        this.loading = false;
        this.loadEmployees();
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          'Error deleting employee: ' +
          (error?.error?.message || error?.message || 'Unknown error');
        console.error('Error deleting employee:', error);
      }
    });
}

  public trackById(index: number, item: Employee): number | undefined {
    return item.id;
  }

  private initializeForm() {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      salary: [0, [Validators.required, Validators.min(25000)]]
    });
  }

  private loadEmployees() {
    this.loading = true;
    this.employeeService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (employees) => {
          this.employees = employees;
          this.loading = false;
        },
        (error) => {
          console.error('Error loading employees:', error);
          this.loading = false;
        }
      );
  }

  private resetForm() {
    this.form.reset({ name: '', email: '', salary: 0 });
  }
}

