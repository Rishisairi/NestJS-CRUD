import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type Resource = 'users' | 'bookings' | 'passengers' | 'tickets';

export interface ApiRecord {
  id: number;
  [key: string]: string | number | undefined;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://localhost:3001';

  constructor(private readonly http: HttpClient) {}

  list(resource: Resource): Observable<ApiRecord[]> {
    return this.http.get<ApiRecord[]>(`${this.baseUrl}/${resource}`);
  }

  create(resource: Resource, payload: Record<string, string | number>): Observable<ApiRecord> {
    return this.http.post<ApiRecord>(`${this.baseUrl}/${resource}`, payload);
  }

  update(
    resource: Resource,
    id: number,
    payload: Record<string, string | number>,
  ): Observable<ApiRecord> {
    return this.http.put<ApiRecord>(`${this.baseUrl}/${resource}/${id}`, payload);
  }

  delete(resource: Resource, id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${resource}/${id}`);
  }
}
