import { Injectable, inject } from '@angular/core';
import { AppUser } from '../models/user.model';
import { FirestoreService } from './firestore.service';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UserService {
  private fs = inject(FirestoreService);

  getUsers(): Observable<AppUser[]> {
    const users = this.fs.collection<AppUser>('users');
    return of(users.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  getUser(uid: string): Observable<AppUser | undefined> {
    const users = this.fs.collection<AppUser>('users');
    return of(users.find((u) => u.uid === uid));
  }

  createUser(user: AppUser) {
    return this.fs.add('users', user);
  }

  updateUser(uid: string, data: Partial<AppUser>) {
    const users = this.fs.collection<AppUser>('users');
    const index = users.findIndex((u) => u.uid === uid);
    if (index >= 0) {
      users[index] = { ...users[index], ...data };
      localStorage.setItem('emap_users', JSON.stringify(users));
    }
  }

  deleteUser(uid: string) {
    const users = this.fs.collection<AppUser>('users');
    const filtered = users.filter((u) => u.uid !== uid);
    localStorage.setItem('emap_users', JSON.stringify(filtered));
    localStorage.removeItem(`emap_pass_${uid}`);
  }
}
