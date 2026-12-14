import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MsalService } from '@azure/msal-angular';
import { environment } from '../../../environments/environment';
import { SHOWCASE } from '../../ui/photos';

type GuestFilter = 'all' | '2' | '4' | '6';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent {
  private readonly msal = inject(MsalService);

  readonly year = new Date().getFullYear();
  readonly status = signal('');
  readonly guestFilter = signal<GuestFilter>('all');
  readonly hasSession = computed(
    () => !!(this.msal.instance.getActiveAccount() ?? this.msal.instance.getAllAccounts()[0]),
  );

  readonly cabins = SHOWCASE;
  readonly filteredCabins = computed(() => {
    const filter = this.guestFilter();
    if (filter === 'all') {
      return this.cabins;
    }
    return this.cabins.filter((c) => c.subtitle.includes(`${filter} huéspedes`));
  });

  readonly gallery = [
    { src: '/photos/cabin-4.jpg', label: 'Domo Mirador Maipo · Tinaja' },
    { src: '/photos/cabin-5.jpg', label: 'Piedra y Nieve · San Alfonso' },
    { src: '/photos/cabin-6.jpg', label: 'Altos del Yeso · Río y bosque' },
  ] as const;

  readonly metrics = [
    { value: '6', label: 'Refugios en cordillera' },
    { value: '2 a 6', label: 'Huéspedes por cabaña' },
    { value: 'Desde $95.000', label: 'Tarifa por noche CLP' },
    { value: '100%', label: 'Preparación previa a tu llegada' },
  ] as const;

  readonly highlights = [
    {
      kicker: 'Entorno andino',
      title: 'Cabañas con alma andina',
      text: 'Refugios de madera y piedra con vista a la cordillera, chimenea a leña y terrazas para desconectar.',
      image: '/photos/cabin-1.png',
    },
    {
      kicker: 'Espacios equipados',
      title: 'Todo listo para tu llegada',
      text: 'Elige fechas, unidad y huéspedes. Nuestro equipo prepara calefacción, cocina y limpieza antes del check-in.',
      image: '/photos/amenities/chimenea.jpg?v=4',
    },
    {
      kicker: 'Estadía tranquila',
      title: 'Reserva clara y segura',
      text: 'Acceso protegido con tu cuenta y seguimiento del estado de tu reserva desde la confirmación hasta el checkout.',
      image: '/photos/amenities/terraza.jpg?v=4',
    },
  ] as const;

  readonly steps = [
    { n: '01', title: 'Explora el catálogo', text: 'Compara fotos, ubicación, comodidades y tarifas por noche.' },
    { n: '02', title: 'Elige tu estadía', text: 'Define fechas, cantidad de huéspedes y la cabaña ideal.' },
    { n: '03', title: 'Llega y descansa', text: 'Recibe tu confirmación y encuentra la cabaña lista para ti.' },
  ] as const;

  setFilter(filter: GuestFilter): void {
    this.guestFilter.set(filter);
  }

  formatClp(value: number): string {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0,
    }).format(value);
  }

  signIn(): void {
    this.startAuth('login');
  }

  createAccount(): void {
    // Entra ID: prompt create abre el flujo de registro cuando el tenant lo permite.
    this.startAuth('create');
  }

  private startAuth(prompt: 'login' | 'create'): void {
    this.status.set(prompt === 'create' ? 'Abriendo registro…' : 'Abriendo inicio de sesión…');
    this.msal.instance.setActiveAccount(null);
    this.msal
      .loginRedirect({
        scopes: environment.apiScopes,
        prompt,
      })
      .subscribe({
        error: (err: unknown) => {
          console.error('MSAL landing', err);
          const msg = err instanceof Error ? err.message : String(err);
          // Si create no está habilitado en el tenant, caemos a select_account.
          if (prompt === 'create') {
            this.msal
              .loginRedirect({
                scopes: environment.apiScopes,
                prompt: 'select_account',
              })
              .subscribe({
                error: (fallbackErr: unknown) => {
                  this.status.set(
                    fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr),
                  );
                },
              });
            return;
          }
          this.status.set(msg);
        },
      });
  }
}
