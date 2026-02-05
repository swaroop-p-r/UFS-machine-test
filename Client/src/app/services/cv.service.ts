import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CvService {
  private baseUrl = 'http://localhost:5000/api/cv';

  constructor(private http: HttpClient) { }

  createUser(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}`, data);
  }

  getUsers(): Observable<any> {
    return this.http.get(`${this.baseUrl}`);
  }

  generatePDF(id: number): Observable<Blob> {
    // Swapped /pdf/${id} to /${id}/pdf to match your backend route
    return this.http.get(`${this.baseUrl}/${id}/pdf`, { responseType: 'blob' });
  }

  // cv.service.ts
  getUserById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  updateUser(id: number, data: any): Observable<any> {
  // We use backticks to include the ID in the URL
  return this.http.put(`${this.baseUrl}/${id}`, data);
}
}
