import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Booking, BookingService } from '../features/bookings/booking.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.css',
})
export class PaymentComponent {
  readonly booking = signal<Booking | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor(route: ActivatedRoute, bookingService: BookingService) {
    const id = Number(route.snapshot.paramMap.get('bookingId'));
    if (!Number.isSafeInteger(id) || id <= 0) {
      this.error.set('This payment link is invalid. Return to booking and select your slots again.');
      this.loading.set(false);
      return;
    }

    bookingService.getById(id).subscribe({
      next: (booking) => {
        this.booking.set(booking);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('We could not load this booking. Please return to the turf page and try again.');
        this.loading.set(false);
      },
    });
  }

  formatDate(date: string): string {
    return new Intl.DateTimeFormat('en', { dateStyle: 'full' }).format(new Date(date));
  }

  formatTime(date: string): string {
    return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(date));
  }
}
