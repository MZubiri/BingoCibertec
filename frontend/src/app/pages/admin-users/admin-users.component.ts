import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { AdminUserResponse } from '../../services/types';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [FormsModule, NgIf, NgFor],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.css'
})
export class AdminUsersComponent implements OnInit {
  users: AdminUserResponse[] = [];
  organizationOptions: any[] = [];
  loading = false;
  error = '';
  success = '';

  // Modals state
  showCreateModal = false;
  showEditModal = false;
  showPasswordModal = false;
  showDeleteModal = false;

  // Form bindings
  selectedUser: AdminUserResponse | null = null;
  
  username = '';
  fullName = '';
  password = '';
  organizationCode = '';
  quotaTotal = 600;

  constructor(public api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.adminOrganizations().subscribe({
      next: (orgs) => {
        this.organizationOptions = orgs.filter(o => o.active);
        this.api.adminUsers().subscribe({
          next: (users) => {
            this.users = users;
            this.loading = false;
          },
          error: (err) => {
            this.error = err?.error?.message ?? 'No se pudieron cargar los representantes';
            this.loading = false;
          }
        });
      },
      error: (err) => {
        this.error = err?.error?.message ?? 'No se pudieron cargar las sedes';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.selectedUser = null;
    this.username = '';
    this.fullName = '';
    this.password = '';
    this.organizationCode = this.organizationOptions.length > 0 ? this.organizationOptions[0].code : '';
    this.quotaTotal = 600;
    this.error = '';
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
  }

  create(): void {
    this.error = '';
    this.success = '';
    if (!this.username.trim() || !this.fullName.trim() || !this.password) {
      this.error = 'Todos los campos son obligatorios';
      return;
    }
    const data = {
      username: this.username.trim(),
      fullName: this.fullName.trim(),
      password: this.password,
      organizationCode: this.organizationCode,
      quotaTotal: this.quotaTotal
    };
    this.api.createAdminUser(data).subscribe({
      next: () => {
        this.success = 'Usuario creado con éxito';
        this.closeCreateModal();
        this.load();
      },
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo crear el usuario')
    });
  }

  openEditModal(user: AdminUserResponse): void {
    this.selectedUser = user;
    this.fullName = user.fullName;
    this.organizationCode = user.organizationCode;
    this.quotaTotal = user.quotaTotal;
    this.error = '';
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
  }

  update(): void {
    if (!this.selectedUser) return;
    this.error = '';
    this.success = '';
    if (!this.fullName.trim()) {
      this.error = 'El nombre completo es obligatorio';
      return;
    }
    const data = {
      fullName: this.fullName.trim(),
      organizationCode: this.organizationCode,
      quotaTotal: this.quotaTotal
    };
    this.api.updateAdminUser(this.selectedUser.id, data).subscribe({
      next: () => {
        this.success = 'Usuario actualizado con éxito';
        this.closeEditModal();
        this.load();
      },
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo actualizar el usuario')
    });
  }

  openPasswordModal(user: AdminUserResponse): void {
    this.selectedUser = user;
    this.password = '';
    this.error = '';
    this.showPasswordModal = true;
  }

  closePasswordModal(): void {
    this.showPasswordModal = false;
  }

  resetPassword(): void {
    if (!this.selectedUser) return;
    this.error = '';
    this.success = '';
    if (!this.password) {
      this.error = 'La contraseña no puede estar vacía';
      return;
    }
    this.api.resetAdminUserPassword(this.selectedUser.id, { password: this.password }).subscribe({
      next: () => {
        this.success = `Contraseña de ${this.selectedUser?.username} restablecida con éxito`;
        this.closePasswordModal();
      },
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo restablecer la contraseña')
    });
  }

  toggleActive(user: AdminUserResponse): void {
    this.error = '';
    this.success = '';
    this.api.toggleAdminUserActive(user.id).subscribe({
      next: () => {
        this.success = `Estado de ${user.username} modificado con éxito`;
        this.load();
      },
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo cambiar el estado del usuario')
    });
  }

  openDeleteModal(user: AdminUserResponse): void {
    this.selectedUser = user;
    this.error = '';
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
  }

  confirmDelete(): void {
    if (!this.selectedUser) return;
    this.error = '';
    this.success = '';
    this.api.deleteAdminUser(this.selectedUser.id).subscribe({
      next: () => {
        this.success = 'Representante eliminado con éxito';
        this.closeDeleteModal();
        this.load();
      },
      error: (err) => {
        this.error = err?.error?.message ?? 'No se pudo eliminar el usuario';
        this.closeDeleteModal();
      }
    });
  }
}
