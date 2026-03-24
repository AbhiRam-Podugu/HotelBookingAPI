import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { extractApiError } from '../../core/services/error.util';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss'
})
export class AuthPageComponent {
  private readonly fb = inject(FormBuilder);

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);
  readonly message = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  setMode(nextMode: 'login' | 'register'): void {
    this.mode.set(nextMode);
    this.error.set(null);
    this.message.set(null);
  }

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = {
      email: this.form.value.email!.trim(),
      password: this.form.value.password!
    };

    this.loading.set(true);
    this.error.set(null);
    this.message.set(null);

    if (this.mode() === 'register') {
      this.auth.register(payload)
        .pipe(switchMap(() => this.auth.login(payload)))
        .subscribe({
          next: () => {
            this.loading.set(false);
            this.message.set('Registration successful. You are now logged in.');
            void this.router.navigateByUrl('/');
          },
          error: (err) => {
            this.loading.set(false);
            this.error.set(extractApiError(err));
          }
        });
      return;
    }

    this.auth.login(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.message.set('Welcome back.');
        void this.router.navigateByUrl('/');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(extractApiError(err));
      }
    });
  }
}
