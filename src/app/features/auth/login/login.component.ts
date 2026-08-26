import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div class="w-full max-w-sm">
        <div class="text-center mb-8">
          <div class="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <span class="text-white font-bold text-xl">E</span>
          </div>
          <h1 class="text-2xl font-semibold text-gray-800">EMAP</h1>
          <p class="text-sm text-gray-500 mt-1">Sistema de Bienes y Servicios</p>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-lg font-medium text-gray-800 mb-6">Iniciar sesión</h2>

          @if (error()) {
            <div class="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{{ error() }}</div>
          }

          <form (submit)="onSubmit($event)" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Correo electrónico</label>
              <input
                type="email"
                [(ngModel)]="email"
                name="email"
                required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                placeholder="correo@emap.com"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Contraseña</label>
              <input
                type="password"
                [(ngModel)]="password"
                name="password"
                required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              [disabled]="loading()"
              class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {{ loading() ? 'Entrando...' : 'Entrar' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  error = signal('');
  loading = signal(false);

  onSubmit(e: Event) {
    e.preventDefault();
    this.error.set('');
    this.loading.set(true);

    try {
      this.auth.login(this.email, this.password);
      this.router.navigate(['/']);
    } catch (err: any) {
      const messages: Record<string, string> = {
        'Usuario no encontrado': 'Usuario no encontrado',
        'Contraseña incorrecta': 'Contraseña incorrecta',
      };
      this.error.set(messages[err.message] || 'Error al iniciar sesión');
    } finally {
      this.loading.set(false);
    }
  }
}
