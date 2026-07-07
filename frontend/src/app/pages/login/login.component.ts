import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  username = '';
  password = '';
  serial = '';
  showLoginForm = false;
  loading = false;
  error = '';
  serialError = '';

  constructor(private auth: AuthService, private router: Router) {}

  submit(): void {
    this.error = '';
    this.loading = true;
    this.auth.login(this.username, this.password).subscribe({
      next: (session) => {
        const target = session.role === 'ADMIN' ? '/admin/dashboard' : '/representante/dashboard';
        this.router.navigateByUrl(target);
      },
      error: (err) => {
        this.error = err?.error?.message ?? 'No se pudo iniciar sesión';
        this.loading = false;
      }
    });
  }

  playVirtual(): void {
    this.serialError = '';
    const clean = this.serial.trim();
    if (!clean) {
      this.serialError = 'Ingresa el número de tu cartón';
      return;
    }
    const num = parseInt(clean, 10);
    if (isNaN(num) || num < 1 || num > 3000) {
      this.serialError = 'El número de cartón debe estar entre 1 y 3000';
      return;
    }
    const padded = num.toString().padStart(4, '0');
    this.router.navigateByUrl(`/carton-virtual/${padded}`);
  }
}
