import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Employee } from '../models/employee';

@Injectable({ providedIn: 'root' })
export class EmployeeService {

  private baseUrl = 'http://localhost:8080/api/employees';

  constructor(private http: HttpClient) {}

  create(emp: Employee) {
    return this.http.post(this.baseUrl, emp);
  }

  getAll() {
    return this.http.get<Employee[]>(this.baseUrl);
  }

delete(id: number) {
  return this.http.delete<string>(`${this.baseUrl}/${id}`);
}
}