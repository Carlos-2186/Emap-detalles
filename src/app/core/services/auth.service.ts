import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { AppUser, UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  currentUser = signal<AppUser | null>(null);
  loading = signal(false);

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  constructor() {
    if (this.isBrowser) {
      const stored = localStorage.getItem('emap_current_user');
      if (stored) {
        this.currentUser.set(JSON.parse(stored));
      }
    }
  }

  private getUsers(): AppUser[] {
    if (!this.isBrowser) return [];
    return JSON.parse(localStorage.getItem('emap_users') || '[]');
  }

  private saveUsers(users: AppUser[]) {
    if (!this.isBrowser) return;
    localStorage.setItem('emap_users', JSON.stringify(users));
  }

  login(email: string, password: string): AppUser {
    const users = this.getUsers();
    const user = users.find((u) => u.email === email);
    if (!user) throw new Error('Usuario no encontrado');
    const storedPass = localStorage.getItem(`emap_pass_${user.uid}`);
    if (storedPass !== password) throw new Error('Contraseña incorrecta');
    if (!user.activo) throw new Error('Usuario desactivado');
    localStorage.setItem('emap_current_user', JSON.stringify(user));
    this.currentUser.set(user);
    return user;
  }

  register(email: string, password: string, nombre: string, rol: UserRole): AppUser {
    const users = this.getUsers();
    if (users.find((u) => u.email === email)) {
      throw new Error('auth/email-already-in-use');
    }
    const uid = 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
    const user: AppUser = {
      uid,
      email,
      nombre,
      rol,
      activo: true,
      createdAt: new Date(),
    };
    users.push(user);
    this.saveUsers(users);
    localStorage.setItem(`emap_pass_${uid}`, password);
    return user;
  }

  logout() {
    localStorage.removeItem('emap_current_user');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  get uid(): string | null {
    return this.currentUser()?.uid ?? null;
  }

  seedUsers() {
    if (!this.isBrowser) return;
    const users = this.getUsers();
    if (users.length > 0) return;

    const seeds = [
      { email: 'admin@emap.com', password: '123456', nombre: 'Administrador General', rol: 'admin' as UserRole },
      { email: 'gerencia@emap.com', password: '123456', nombre: 'Roberto Gerente', rol: 'gerencia' as UserRole },
      { email: 'almacen@emap.com', password: '123456', nombre: 'Carlos Mendoza', rol: 'almacen' as UserRole },
      { email: 'contabilidad@emap.com', password: '123456', nombre: 'María López', rol: 'contabilidad' as UserRole },
      { email: 'comercial@emap.com', password: '123456', nombre: 'Ana Comercial', rol: 'comercializadora' as UserRole },
      { email: 'usuario@emap.com', password: '123456', nombre: 'Juan Pérez', rol: 'usuario' as UserRole },
      { email: 'ana@emap.com', password: '123456', nombre: 'Ana García', rol: 'usuario' as UserRole },
    ];

    const allUsers: AppUser[] = [];
    for (const s of seeds) {
      const uid = 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
      const user: AppUser = {
        uid,
        email: s.email,
        nombre: s.nombre,
        rol: s.rol,
        activo: true,
        createdAt: new Date(),
      };
      allUsers.push(user);
      localStorage.setItem(`emap_pass_${uid}`, s.password);
    }
    this.saveUsers(allUsers);
  }
}
