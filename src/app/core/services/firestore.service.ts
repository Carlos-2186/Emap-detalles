import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FirestoreService {
  private platformId = inject(PLATFORM_ID);

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private getCollection<T>(path: string): T[] {
    if (!this.isBrowser) return [];
    return JSON.parse(localStorage.getItem(`emap_${path}`) || '[]');
  }

  private saveCollection<T>(path: string, data: T[]) {
    if (!this.isBrowser) return;
    localStorage.setItem(`emap_${path}`, JSON.stringify(data));
  }

  collection$<T>(path: string): Observable<T[]> {
    const data = this.getCollection<T>(path);
    return new BehaviorSubject<T[]>(data).asObservable();
  }

  collection<T>(path: string): T[] {
    return this.getCollection<T>(path);
  }

  doc$<T>(path: string): Observable<T | undefined> {
    const parts = path.split('/');
    const collectionPath = parts.slice(0, -1).join('/');
    const docId = parts[parts.length - 1];
    const data = this.getCollection<any>(collectionPath);
    const doc = data.find((d: any) => d.id === docId || d.uid === docId);
    return new BehaviorSubject<T | undefined>(doc).asObservable();
  }

  doc<T>(path: string): T | undefined {
    const parts = path.split('/');
    const collectionPath = parts.slice(0, -1).join('/');
    const docId = parts[parts.length - 1];
    const data = this.getCollection<any>(collectionPath);
    return data.find((d: any) => d.id === docId || d.uid === docId);
  }

  add<T>(path: string, data: T) {
    const collection = this.getCollection<T>(path);
    collection.push(data);
    this.saveCollection(path, collection);
    return data;
  }

  update<T>(path: string, partial: Partial<T>) {
    const parts = path.split('/');
    const collectionPath = parts.slice(0, -1).join('/');
    const docId = parts[parts.length - 1];
    const collection = this.getCollection<any>(collectionPath);
    const index = collection.findIndex((d: any) => d.id === docId || d.uid === docId);
    if (index >= 0) {
      collection[index] = { ...collection[index], ...partial };
      this.saveCollection(collectionPath, collection);
    }
  }

  delete<T>(path: string) {
    const parts = path.split('/');
    const collectionPath = parts.slice(0, -1).join('/');
    const docId = parts[parts.length - 1];
    const collection = this.getCollection<any>(collectionPath);
    const filtered = collection.filter((d: any) => d.id !== docId && d.uid !== docId);
    this.saveCollection(collectionPath, filtered);
  }

  generateId(): string {
    return Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  }
}
