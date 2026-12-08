import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from '../../core/services/api';

export interface BookingItem {
  id: number;
  turfSlotId: number;
  startDateTime: string;
  endDateTime: string;
  price: number;
}

export interface Booking {
  id: number;
  bookingDate: string;
  status: string;
  totalAmount: number;
  bookingItems: BookingItem[];
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly route = 'Booking';

  constructor(private readonly api: Api) {}

  create(slotIds: number[]): Observable<Booking> {
    return this.api.post<Booking, { slotIds: number[] }>(this.route, { slotIds });
  }

  getById(id: number): Observable<Booking> {
    return this.api.get<Booking>(`${this.route}/${id}`);
  }
}
