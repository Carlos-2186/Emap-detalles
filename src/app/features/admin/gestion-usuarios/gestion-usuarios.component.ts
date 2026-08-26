import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe, NgClass } from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { AppUser, UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-gestion-usuarios',
  standalone: true,
  imports: [FormsModule, DatePipe, NgClass],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-gray-800">Gestión de Usuarios</h1>
          <p class="text-sm text-gray-500 mt-1">Administrar usuarios del sistema</p>
        </div>
        <button (click)="showForm.set(!showForm())"
          class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
          {{ showForm() ? 'Cancelar' : '+ Nuevo Usuario' }}
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 class="font-medium text-gray-800 mb-4">Crear Usuario</h3>

          @if (formError()) {
            <div class="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{{ formError() }}</div>
          }
          @if (formSuccess()) {
            <div class="mb-4 p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg">{{ formSuccess() }}</div>
          }

          <form (submit)="createUser($event)" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Nombre</label>
              <input type="text" [(ngModel)]="newUser.nombre" name="nombre" required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" [(ngModel)]="newUser.email" name="email" required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Contraseña</label>
              <input type="password" [(ngModel)]="newUser.password" name="password" required minlength="6"
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Rol</label>
              <select [(ngModel)]="newUser.rol" name="rol"
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                <option value="usuario">Usuario</option>
                <option value="almacen">Almacén</option>
                <option value="contabilidad">Contabilidad</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <button type="submit" [disabled]="formLoading()"
                class="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                {{ formLoading() ? 'Creando...' : 'Crear Usuario' }}
              </button>
            </div>
          </form>
        </div>
      }

      <div class="bg-white rounded-xl border border-gray-100">
        <div class="divide-y divide-gray-50">
          @for (user of users(); track user.uid) {
            <div class="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div class="flex items-center gap-4">
                <div class="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  <span class="text-sm font-medium text-gray-600">{{ getInitials(user.nombre) }}</span>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-800">{{ user.nombre }}</p>
                  <p class="text-xs text-gray-500">{{ user.email }}</p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <span class="px-2.5 py-1 text-xs font-medium rounded-full capitalize"
                  [ngClass]="getRolClass(user.rol)">
                  {{ user.rol }}
                </span>
                <span class="text-xs text-gray-400">{{ user.createdAt | date:'dd/MM/yyyy' }}</span>
                @if (user.uid !== currentUid) {
                  <div class="flex gap-1">
                    <button (click)="toggleActive(user)" class="p-1.5 text-gray-400 hover:text-amber-600 rounded-lg hover:bg-amber-50 transition-colors" title="Toggle activo">
                      @if (user.activo) {
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/>
                        </svg>
                      } @else {
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                      }
                    </button>
                    <button (click)="deleteUser(user)" class="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors" title="Eliminar">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                }
              </div>
            </div>
          } @empty {
            <p class="p-8 text-sm text-gray-400 text-center">No hay usuarios</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class GestionUsuariosComponent implements OnInit {
  private userService = inject(UserService);
  private auth = inject(AuthService);

  users = signal<AppUser[]>([]);
  showForm = signal(false);
  formError = signal('');
  formSuccess = signal('');
  formLoading = signal(false);
  currentUid = '';

  newUser = {
    nombre: '',
    email: '',
    password: '',
    rol: 'usuario' as UserRole,
  };

  constructor() {
    this.currentUid = this.auth.uid || '';
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe((users) => {
      this.users.set(users as AppUser[]);
    });
  }

  createUser(e: Event) {
    e.preventDefault();
    this.formError.set('');
    this.formSuccess.set('');
    this.formLoading.set(true);

    try {
      this.auth.register(this.newUser.email, this.newUser.password, this.newUser.nombre, this.newUser.rol);
      this.formSuccess.set('Usuario creado exitosamente');
      this.newUser = { nombre: '', email: '', password: '', rol: 'usuario' };
      this.loadUsers();
      setTimeout(() => this.showForm.set(false), 1500);
    } catch (err: any) {
      const messages: Record<string, string> = {
        'auth/email-already-in-use': 'Este correo ya está registrado',
      };
      this.formError.set(messages[err.message] || 'Error al crear usuario');
    } finally {
      this.formLoading.set(false);
    }
  }

  toggleActive(user: AppUser) {
    this.userService.updateUser(user.uid, { activo: !user.activo });
    this.loadUsers();
  }

  deleteUser(user: AppUser) {
    if (confirm(`¿Eliminar al usuario "${user.nombre}"?`)) {
      this.userService.deleteUser(user.uid);
      this.loadUsers();
    }
  }

  getInitials(nombre: string): string {
    return nombre
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getRolClass(rol: string): string {
    const classes: Record<string, string> = {
      admin: 'bg-red-50 text-red-700',
      almacen: 'bg-blue-50 text-blue-700',
      contabilidad: 'bg-purple-50 text-purple-700',
      usuario: 'bg-gray-100 text-gray-600',
    };
    return classes[rol] || 'bg-gray-100 text-gray-600';
  }
}
