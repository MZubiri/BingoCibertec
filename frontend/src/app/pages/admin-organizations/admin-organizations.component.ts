import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-organizations',
  standalone: true,
  imports: [FormsModule, NgIf, NgFor],
  templateUrl: './admin-organizations.component.html',
  styleUrl: './admin-organizations.component.css'
})
export class AdminOrganizationsComponent implements OnInit {
  organizations: any[] = [];
  loading = false;
  error = '';
  success = '';

  // Modals state
  showCreateModal = false;
  showEditModal = false;
  showDeleteModal = false;

  // Form bindings
  selectedOrg: any = null;
  code = '';
  name = '';
  rangeStart = 1;
  rangeEnd = 600;

  constructor(public api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.adminOrganizations().subscribe({
      next: (orgs) => {
        this.organizations = orgs;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message ?? 'No se pudieron cargar las sedes';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.selectedOrg = null;
    this.code = '';
    this.name = '';
    this.rangeStart = 1;
    this.rangeEnd = 600;
    this.error = '';
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
  }

  create(): void {
    this.error = '';
    this.success = '';
    if (!this.code.trim() || !this.name.trim()) {
      this.error = 'Todos los campos son obligatorios';
      return;
    }
    const data = {
      code: this.code.trim().toUpperCase(),
      name: this.name.trim(),
      rangeStart: 0,
      rangeEnd: 0
    };
    this.api.createAdminOrganization(data).subscribe({
      next: () => {
        this.success = 'Sede creada con éxito';
        this.closeCreateModal();
        this.load();
      },
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo crear la sede')
    });
  }

  openEditModal(org: any): void {
    this.selectedOrg = org;
    this.code = org.code;
    this.name = org.name;
    this.rangeStart = 0;
    this.rangeEnd = 0;
    this.error = '';
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
  }

  update(): void {
    if (!this.selectedOrg) return;
    this.error = '';
    this.success = '';
    if (!this.name.trim()) {
      this.error = 'El nombre es obligatorio';
      return;
    }
    const data = {
      name: this.name.trim(),
      rangeStart: 0,
      rangeEnd: 0
    };
    this.api.updateAdminOrganization(this.selectedOrg.code, data).subscribe({
      next: () => {
        this.success = 'Sede actualizada con éxito';
        this.closeEditModal();
        this.load();
      },
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo actualizar la sede')
    });
  }

  toggleActive(org: any): void {
    this.error = '';
    this.success = '';
    this.api.toggleAdminOrganizationActive(org.code).subscribe({
      next: () => {
        this.success = `Estado de la sede ${org.name} modificado con éxito`;
        this.load();
      },
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo cambiar el estado de la sede')
    });
  }

  openDeleteModal(org: any): void {
    this.selectedOrg = org;
    this.error = '';
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
  }

  confirmDelete(): void {
    if (!this.selectedOrg) return;
    this.error = '';
    this.success = '';
    this.api.deleteAdminOrganization(this.selectedOrg.code).subscribe({
      next: () => {
        this.success = 'Sede eliminada con éxito';
        this.closeDeleteModal();
        this.load();
      },
      error: (err) => {
        this.error = err?.error?.message ?? 'No se pudo eliminar la sede';
        this.closeDeleteModal();
      }
    });
  }
}
