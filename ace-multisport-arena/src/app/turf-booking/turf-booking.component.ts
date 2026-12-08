import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { TurfSlot, TurfSlotService } from '../features/slots/turSlotService';
import { BookingService } from '../features/bookings/booking.service';

@Component({
  selector: 'app-turf-booking', standalone: true, imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './turf-booking.component.html'
})
export class TurfBookingComponent {
  selectedDate = '';
  selectedSlots = signal<number[]>([]);
  slots = signal<TurfSlot[]>([]);
  loadingSlots = signal(false);
  submittingBooking = signal(false);
  bookingError = signal('');
  slotsError = signal('');
  selectedSlotDetails = computed(() =>
    this.slots().filter((slot) => this.selectedSlots().includes(slot.id)),
  );
  selectedTotal = computed(() => this.selectedSlotDetails().reduce((total, slot) => total + slot.price, 0));
  readonly minDate = this.localDateString(new Date());

  private requestNumber = 0;

  constructor(
    private readonly turfSlotService: TurfSlotService,
    private readonly bookingService: BookingService,
    private readonly router: Router,
  ) {}

  get canSubmitBooking(): boolean {
    const selected = this.selectedSlots();
    const currentSlots = this.slots();
    return Boolean(this.selectedDate)
      && !this.loadingSlots()
      && !this.submittingBooking()
      && selected.length > 0
      && selected.every((id) => currentSlots.some((slot) => slot.id === id && slot.isAvailable));
  }

  onDateChange(date: string): void {
    const request = ++this.requestNumber;
    this.selectedSlots.set([]);
    this.bookingError.set('');
    this.slots.set([]);
    this.slotsError.set('');
    this.loadingSlots.set(Boolean(date));
    if (!date) return;

    this.turfSlotService.getByDate(date).subscribe({
      next: (slots) => {
        if (request !== this.requestNumber) return;
        this.slots.set([...slots].sort((a, b) => a.startTime.localeCompare(b.startTime)));
        this.loadingSlots.set(false);
      },
      error: () => {
        if (request !== this.requestNumber) return;
        this.slotsError.set('Could not load availability. Please try again.');
        this.loadingSlots.set(false);
      },
    });
  }

  toggleSlot(slotId: number): void {
    this.bookingError.set('');
    this.selectedSlots.update((selected) => selected.includes(slotId)
      ? selected.filter((id) => id !== slotId)
      : [...selected, slotId]);
  }

  submitBooking(): void {
    if (!this.canSubmitBooking) {
      this.bookingError.set('Choose a date and at least one available slot to continue.');
      return;
    }

    const slotIds = [...this.selectedSlots()];
    this.submittingBooking.set(true);
    this.bookingError.set('');
    this.bookingService.create(slotIds).subscribe({
      next: (booking) => {
        this.submittingBooking.set(false);
        void this.router.navigate(['/payment', booking.id]);
      },
      error: (error: { error?: { message?: string } }) => {
        this.submittingBooking.set(false);
        this.onDateChange(this.selectedDate);
        this.bookingError.set(error.error?.message ?? 'Could not reserve these slots. Refresh availability and try again.');
      },
    });
  }

  formatTime(time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const suffix = hours < 12 ? 'AM' : 'PM';
    return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${suffix}`;
  }

  formatSlot(slot: TurfSlot): string {
    return `${this.formatTime(slot.startTime)} - ${this.formatTime(slot.endTime)}`;
  }

  get readableDate(): string {
    if (!this.selectedDate) return 'Choose a date';
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${this.selectedDate}T00:00:00Z`));
  }

  private localDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
