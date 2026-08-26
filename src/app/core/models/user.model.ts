export type UserRole = 'admin' | 'gerencia' | 'almacen' | 'contabilidad' | 'comercializadora' | 'usuario';

export interface AppUser {
  uid: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  createdAt: Date;
}
