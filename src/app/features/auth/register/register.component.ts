import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="max-w-xl mx-auto">
      <div class="mb-8">
        <h1 class="text-2xl font-semibold text-gray-800">Crear Usuario</h1>
        <p class="text-sm text-gray-500 mt-1">Registrar un nuevo usuario en el sistema</p>
      </div>

      @if (success()) {
        <div class="mb-4 p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg">{{ success() }}</div>
      }

      @if (error()) {
        <div class="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{{ error() }}</div>
      }

      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <form (submit)="onSubmit($event)" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">Nombre completo</label>
            <input type="text" [(ngModel)]="nombre" name="nombre" required
              class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder="Juan Pérez" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">Correo electrónico</label>
            <input type="email" [(ngModel)]="email" name="email" required
              class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder="correo@emap.com" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">Contraseña</label>
            <input type="password" [(ngModel)]="password" name="password" required minlength="6"
              class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder="Mínimo 6 caracteres" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">Rol</label>
            <select [(ngModel)]="rol" name="rol"
              class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
              <option value="usuario">Usuario</option>
              <option value="almacen">Almacén</option>
              <option value="contabilidad">Contabilidad</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          <button type="submit" [disabled]="loading()"
            class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
            {{ loading() ? 'Creando...' : 'Crear Usuario' }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private auth = inject(AuthService);

  nombre = '';
  email = '';
  password = '';
  rol: UserRole = 'usuario';
  error = signal('');
  success = signal('');
  loading = signal(false);

  onSubmit(e: Event) {
    e.preventDefault();
    this.error.set('');
    this.success.set('');
    this.loading.set(true);

    try {
      this.auth.register(this.email, this.password, this.nombre, this.rol);
      this.success.set(`Usuario "${this.nombre}" creado exitosamente`);
      this.nombre = '';
      this.email = '';
      this.password = '';
      this.rol = 'usuario';
    } catch (err: any) {
      const messages: Record<string, string> = {
        'auth/email-already-in-use': 'Este correo ya está registrado',
        'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
      };
      this.error.set(messages[err.message] || 'Error al crear usuario');
    } finally {
      this.loading.set(false);
    }
  }
}
