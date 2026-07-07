import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AdminDashboard } from '../../services/types';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent implements OnInit {
  data: AdminDashboard | null = null;
  error = '';
  successMessage = '';

  // Config modal states
  showConfigModal = false;
  winNotificationsEnabled = true;

  constructor(public api: ApiService) {}

  ngOnInit(): void {
    this.api.adminDashboard().subscribe({
      next: (data) => (this.data = data),
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo cargar el dashboard')
    });
  }

  openConfigModal(): void {
    this.error = '';
    this.successMessage = '';
    this.api.adminConfigs().subscribe({
      next: (configs) => {
        const winCfg = configs.find(c => c.key === 'win_notifications_enabled');
        if (winCfg) {
          this.winNotificationsEnabled = winCfg.value === 'true';
        }
        this.showConfigModal = true;
      },
      error: (err) => this.error = err?.error?.message ?? 'No se pudieron cargar las configuraciones'
    });
  }

  closeConfigModal(): void {
    this.showConfigModal = false;
  }

  saveConfig(): void {
    this.error = '';
    this.successMessage = '';
    const configs = [
      { key: 'win_notifications_enabled', value: this.winNotificationsEnabled ? 'true' : 'false' }
    ];
    this.api.updateAdminConfigs(configs).subscribe({
      next: () => {
        this.successMessage = 'Configuración guardada correctamente';
        this.closeConfigModal();
      },
      error: (err) => this.error = err?.error?.message ?? 'No se pudo guardar la configuración'
    });
  }

  assignedPercent(): number {
    if (!this.data?.totalCards) return 0;
    return this.percent(this.data.assignedCards, this.data.totalCards);
  }

  availablePercent(): number {
    if (!this.data?.totalCards) return 0;
    return this.percent(this.data.availableCards, this.data.totalCards);
  }

  orgAssignedPercent(assigned: number): number {
    if (!this.data?.assignedCards) return 0;
    return this.percent(assigned, this.data.assignedCards);
  }

  assignedVisualPercent(): number {
    if (!this.data?.assignedCards) return 0;
    return Math.max(this.assignedPercent(), 2);
  }

  availableVisualPercent(): number {
    if (!this.data?.availableCards) return 0;
    const available = this.availablePercent();
    return this.data.assignedCards > 0 ? Math.max(0, 100 - this.assignedVisualPercent()) : available;
  }

  private percent(value: number, total: number): number {
    if (!total) return 0;
    return Math.round((value / total) * 1000) / 10;
  }
}
