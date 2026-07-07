import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AvailableCard,
  AdminCard,
  AdminCardFilters,
  AdminDashboard,
  CardResponse,
  CardHistoryFilters,
  PageResponse,
  VendorDashboard,
  VerifyResponse,
  AdminUserResponse
} from './types';
import { apiBaseUrl, appUrl } from './api-url';

const API_URL = apiBaseUrl();

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  formatOrg(org: string): string {
    if (!org) return '';
    switch (org) {
      case 'LIMA_CENTRO': return 'Lima Centro';
      case 'INDEPENDENCIA': return 'Independecia';
      case 'SAN_JUAN_DE_LURIGANCHO': return 'San Juan de Lurigancho';
      case 'TRUJILLO': return 'Trujillo';
      case 'VIRTUAL': return 'Virtual';
      default: {
        return org.split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');
      }
    }
  }

  vendorDashboard(): Observable<VendorDashboard> {
    return this.http.get<VendorDashboard>(`${API_URL}/representative/dashboard`);
  }

  availableCards(search: string, page: number, size: number): Observable<PageResponse<AvailableCard>> {
    return this.http.get<PageResponse<AvailableCard>>(`${API_URL}/representative/cards/available`, {
      params: { search, page, size }
    });
  }

  generateCard(buyerName: string, serial: string, idempotencyKey: string): Observable<CardResponse> {
    return this.http.post<CardResponse>(
      `${API_URL}/representative/cards/generate`,
      { buyerName, serial, idempotencyKey },
      { headers: { 'Idempotency-Key': idempotencyKey } }
    );
  }

  vendorCards(filters: CardHistoryFilters = {}): Observable<CardResponse[]> {
    return this.http.get<CardResponse[]>(`${API_URL}/representative/cards`, {
      params: this.cleanParams(filters)
    });
  }

  adminDashboard(): Observable<AdminDashboard> {
    return this.http.get<AdminDashboard>(`${API_URL}/admin/dashboard`);
  }

  adminCards(filters: AdminCardFilters = {}): Observable<AdminCard[]> {
    return this.http.get<AdminCard[]>(`${API_URL}/admin/cards`, {
      params: this.cleanParams(filters)
    });
  }

  cancelCard(id: number, keepCancelled: boolean = true): Observable<CardResponse> {
    return this.http.patch<CardResponse>(`${API_URL}/cards/${id}/cancel?keepCancelled=${keepCancelled}`, {});
  }

  changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${API_URL}/account/change-password`, {
      currentPassword,
      newPassword,
      confirmPassword
    });
  }

  verify(serial: string): Observable<VerifyResponse> {
    return this.http.get<VerifyResponse>(`${API_URL}/public/cards/${serial}/verify`);
  }

  pdfUrl(serial: string): string {
    return `${API_URL}/cards/${serial}/pdf`;
  }

  publicPdfUrl(serial: string): string {
    return `${API_URL}/public/cards/${serial}/pdf`;
  }

  appUrl(path: string): string {
    return appUrl(path);
  }

  pdfBlob(serial: string): Observable<Blob> {
    return this.http.get(`${API_URL}/cards/${serial}/pdf`, { responseType: 'blob' });
  }

  publicPdfBlob(serial: string): Observable<Blob> {
    return this.http.get(this.publicPdfUrl(serial), { responseType: 'blob' });
  }

  viewPdf(serial: string): void {
    this.pdfBlob(serial).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    });
  }

  downloadPdf(serial: string, buyerName?: string | null): void {
    this.pdfBlob(serial).subscribe((blob) => {
      const safeBuyer = (buyerName || 'comprador').normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `carton_${serial}_${safeBuyer}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  downloadPublicPdf(serial: string, buyerName?: string | null): Observable<Blob> {
    return this.publicPdfBlob(serial);
  }

  adminUsers(): Observable<AdminUserResponse[]> {
    return this.http.get<AdminUserResponse[]>(`${API_URL}/admin/users`);
  }

  createAdminUser(data: any): Observable<AdminUserResponse> {
    return this.http.post<AdminUserResponse>(`${API_URL}/admin/users`, data);
  }

  updateAdminUser(id: number, data: any): Observable<AdminUserResponse> {
    return this.http.put<AdminUserResponse>(`${API_URL}/admin/users/${id}`, data);
  }

  toggleAdminUserActive(id: number): Observable<AdminUserResponse> {
    return this.http.patch<AdminUserResponse>(`${API_URL}/admin/users/${id}/toggle-active`, {});
  }

  resetAdminUserPassword(id: number, data: any): Observable<any> {
    return this.http.patch<any>(`${API_URL}/admin/users/${id}/reset-password`, data);
  }

  deleteAdminUser(id: number): Observable<any> {
    return this.http.delete<any>(`${API_URL}/admin/users/${id}`);
  }

  adminOrganizations(): Observable<any[]> {
    return this.http.get<any[]>(`${API_URL}/admin/organizations`);
  }

  createAdminOrganization(data: any): Observable<any> {
    return this.http.post<any>(`${API_URL}/admin/organizations`, data);
  }

  updateAdminOrganization(code: string, data: any): Observable<any> {
    return this.http.put<any>(`${API_URL}/admin/organizations/${code}`, data);
  }

  toggleAdminOrganizationActive(code: string): Observable<any> {
    return this.http.patch<any>(`${API_URL}/admin/organizations/${code}/toggle-active`, {});
  }

  deleteAdminOrganization(code: string): Observable<any> {
    return this.http.delete<any>(`${API_URL}/admin/organizations/${code}`);
  }

  winNotificationsEnabled(): Observable<{ enabled: boolean }> {
    return this.http.get<{ enabled: boolean }>(`${API_URL}/public/configs/win-notifications`);
  }

  adminConfigs(): Observable<any[]> {
    return this.http.get<any[]>(`${API_URL}/admin/configs`);
  }

  updateAdminConfigs(configs: any[]): Observable<any[]> {
    return this.http.put<any[]>(`${API_URL}/admin/configs`, configs);
  }

  private cleanParams<T extends object>(values: T): Record<string, string> {
    return Object.fromEntries(
      Object.entries(values)
        .filter(([, value]) => value !== undefined && value !== '')
        .map(([key, value]) => [key, String(value)])
    );
  }
}
