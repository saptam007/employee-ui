import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EmployeeService } from './employee';
import { Employee } from '../models/employee';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:8080/api/employees';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EmployeeService]
    });
    service = TestBed.inject(EmployeeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('create', () => {
    it('should create an employee and return the response', () => {
      const mockEmployee: Employee = {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        salary: 50000
      };

      service.create(mockEmployee).subscribe(response => {
        expect(response).toEqual(mockEmployee);
      });

      const req = httpMock.expectOne(baseUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockEmployee);
      req.flush(mockEmployee);
    });

    it('should handle create error', () => {
      const mockEmployee: Employee = {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        salary: 50000
      };

      service.create(mockEmployee).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(baseUrl);
      req.flush('Bad Request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('getAll', () => {
    it('should fetch all employees', () => {
      const mockEmployees: Employee[] = [
        { id: 1, name: 'John Doe', email: 'john@example.com', salary: 50000 },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', salary: 60000 }
      ];

      service.getAll().subscribe(employees => {
        expect(employees.length).toBe(2);
        expect(employees).toEqual(mockEmployees);
      });

      const req = httpMock.expectOne(baseUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockEmployees);
    });

    it('should return empty array when no employees exist', () => {
      service.getAll().subscribe(employees => {
        expect(employees.length).toBe(0);
        expect(employees).toEqual([]);
      });

      const req = httpMock.expectOne(baseUrl);
      req.flush([]);
    });

    it('should handle getAll error', () => {
      service.getAll().subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(500);
        }
      );

      const req = httpMock.expectOne(baseUrl);
      req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('delete', () => {
    it('should delete an employee by id', () => {
      const employeeId = 1;
      const successMessage = 'Employee deleted successfully';

      service.delete(employeeId).subscribe(response => {
        expect(response).toBe(successMessage);
      });

      const req = httpMock.expectOne(`${baseUrl}/${employeeId}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(successMessage);
    });

    it('should handle delete error when employee not found', () => {
      const employeeId = 999;

      service.delete(employeeId).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/${employeeId}`);
      req.flush('Employee not found', { status: 404, statusText: 'Not Found' });
    });
  });
});
