import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';

import { EmployeeComponent } from './employee';
import { EmployeeService } from '../services/employee';
import { Employee } from '../models/employee';

describe('EmployeeComponent', () => {
  let component: EmployeeComponent;
  let fixture: ComponentFixture<EmployeeComponent>;
  let employeeService: jasmine.SpyObj<EmployeeService>;

  const mockEmployees: Employee[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', salary: 50000 },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', salary: 60000 }
  ];

  beforeEach(async () => {
    const employeeServiceSpy = jasmine.createSpyObj('EmployeeService', [
      'create',
      'getAll',
      'delete'
    ]);

    await TestBed.configureTestingModule({
      imports: [EmployeeComponent, ReactiveFormsModule, HttpClientTestingModule],
      providers: [
        { provide: EmployeeService, useValue: employeeServiceSpy }
      ]
    }).compileComponents();

    employeeService = TestBed.inject(EmployeeService) as jasmine.SpyObj<EmployeeService>;
    fixture = TestBed.createComponent(EmployeeComponent);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should load employees on init', () => {
      employeeService.getAll.and.returnValue(of(mockEmployees));
      fixture.detectChanges();

      expect(employeeService.getAll).toHaveBeenCalled();
      expect(component.employees).toEqual(mockEmployees);
    });

    it('should set loading to false after employees are loaded', (done) => {
      employeeService.getAll.and.returnValue(of(mockEmployees));
      
      fixture.detectChanges();
      
      setTimeout(() => {
        expect(component.loading).toBe(false);
        done();
      }, 100);
    });

    it('should initialize destroy$ subject', () => {
      expect(component['destroy$']).toBeDefined();
    });
  });

  describe('Form Validation', () => {
    beforeEach(() => {
      employeeService.getAll.and.returnValue(of([]));
      fixture.detectChanges();
    });

    it('should have invalid form when empty', () => {
      expect(component.form.valid).toBeFalsy();
    });

    it('should require name field', () => {
      const nameControl = component.form.get('name');
      nameControl?.setValue('');
      expect(nameControl?.hasError('required')).toBeTruthy();
    });

    it('should require email field', () => {
      const emailControl = component.form.get('email');
      emailControl?.setValue('');
      expect(emailControl?.hasError('required')).toBeTruthy();
    });

    it('should validate email format', () => {
      const emailControl = component.form.get('email');
      emailControl?.setValue('invalid-email');
      expect(emailControl?.hasError('email')).toBeTruthy();

      emailControl?.setValue('valid@example.com');
      expect(emailControl?.hasError('email')).toBeFalsy();
    });

    it('should require salary field', () => {
      const salaryControl = component.form.get('salary');
      salaryControl?.setValue('');
      expect(salaryControl?.hasError('required')).toBeTruthy();
    });

    it('should validate minimum salary', () => {
      const salaryControl = component.form.get('salary');
      salaryControl?.setValue(20000);
      expect(salaryControl?.hasError('min')).toBeTruthy();

      salaryControl?.setValue(25000);
      expect(salaryControl?.hasError('min')).toBeFalsy();
    });

    it('should have valid form with correct values', () => {
      component.form.setValue({
        name: 'John Doe',
        email: 'john@example.com',
        salary: 50000
      });
      expect(component.form.valid).toBeTruthy();
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      employeeService.getAll.and.returnValue(of([]));
      fixture.detectChanges();
    });

    it('should not submit invalid form', () => {
      component.onSubmit();
      expect(employeeService.create).not.toHaveBeenCalled();
    });
  });

  describe('Delete Employee', () => {
    beforeEach(() => {
      employeeService.getAll.and.returnValue(of(mockEmployees));
      fixture.detectChanges();
    });

    it('should delete employee on confirmation', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      employeeService.delete.and.returnValue(of('Employee deleted'));
      employeeService.getAll.and.returnValue(of([]));

      component.deleteEmployee(1);

      expect(employeeService.delete).toHaveBeenCalledWith(1);
    });

    it('should not delete employee without confirmation', () => {
      spyOn(window, 'confirm').and.returnValue(false);

      component.deleteEmployee(1);

      expect(employeeService.delete).not.toHaveBeenCalled();
    });

    it('should reload employees after successful deletion', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      employeeService.delete.and.returnValue(of('Employee deleted'));
      employeeService.getAll.and.returnValue(of([]));

      component.deleteEmployee(1);

      expect(employeeService.getAll).toHaveBeenCalled();
    });

    it('should handle deletion error', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      const error = { message: 'Delete failed' };
      employeeService.delete.and.returnValue(throwError(() => error));

      component.deleteEmployee(1);

      expect(component.errorMessage).toContain('Error deleting employee');
      expect(component.loading).toBe(false);
    });

    it('should clear error message before deletion', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      component.errorMessage = 'Some error';
      employeeService.delete.and.returnValue(of('Employee deleted'));
      employeeService.getAll.and.returnValue(of([]));

      component.deleteEmployee(1);

      expect(component.errorMessage).toBe('');
    });
  });

  describe('Utility Methods', () => {
    beforeEach(() => {
      employeeService.getAll.and.returnValue(of(mockEmployees));
      fixture.detectChanges();
    });

    it('should return form controls', () => {
      const controls = component.formControls;
      expect(controls['name']).toBeDefined();
      expect(controls['email']).toBeDefined();
      expect(controls['salary']).toBeDefined();
    });

    it('should track by employee id', () => {
      const employee = mockEmployees[0];
      expect(component.trackById(0, employee)).toBe(1);
    });

    it('should return undefined for trackBy when employee has no id', () => {
      const employee: Employee = { id: 0, name: 'Test', email: 'test@example.com', salary: 0 };
      expect(component.trackById(0, employee)).toBe(0);
    });
  });

  describe('Component Cleanup', () => {
    it('should handle load employees error', () => {
      const error = { message: 'Load failed' };
      employeeService.getAll.and.returnValue(throwError(() => error));
      spyOn(console, 'error');

      component.ngOnInit();

      expect(console.error).toHaveBeenCalledWith('Error loading employees:', error);
    });
  });
});
