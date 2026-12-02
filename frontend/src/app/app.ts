import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, ApiRecord, Resource } from './api.service';

interface Field {
  key: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number';
  required: boolean;
}

interface ResourceDefinition {
  key: Resource;
  label: string;
  description: string;
  fields: Field[];
  columns: { key: string; label: string }[];
}

const RESOURCES: ResourceDefinition[] = [
  {
    key: 'users',
    label: 'Users',
    description: 'Manage registered users',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'email', label: 'Email', type: 'email', required: true },
      { key: 'password', label: 'Password', type: 'password', required: true },
    ],
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
    ],
  },
  {
    key: 'bookings',
    label: 'Bookings',
    description: 'Track reservations and booking codes',
    fields: [
      { key: 'bookingCode', label: 'Booking code', type: 'text', required: true },
      { key: 'userId', label: 'User ID', type: 'number', required: true },
    ],
    columns: [
      { key: 'bookingCode', label: 'Booking code' },
      { key: 'userId', label: 'User ID' },
    ],
  },
  {
    key: 'passengers',
    label: 'Passengers',
    description: 'Manage passengers attached to bookings',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'bookingId', label: 'Booking ID', type: 'number', required: true },
    ],
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'bookingId', label: 'Booking ID' },
    ],
  },
  {
    key: 'tickets',
    label: 'Tickets',
    description: 'Manage seats and ticket assignments',
    fields: [
      { key: 'seatNumber', label: 'Seat number', type: 'text', required: true },
      { key: 'bookingId', label: 'Booking ID', type: 'number', required: true },
    ],
    columns: [
      { key: 'seatNumber', label: 'Seat number' },
      { key: 'bookingId', label: 'Booking ID' },
    ],
  },
];

@Component({
  imports: [FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  readonly resources = RESOURCES;
  activeResource = RESOURCES[0];
  records: ApiRecord[] = [];
  draft: Record<string, string | number> = {};
  editingId: number | null = null;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly api: ApiService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadRecords();
  }

  selectResource(resource: ResourceDefinition): void {
    this.activeResource = resource;
    this.resetForm();
    this.loadRecords();
  }

  loadRecords(): void {
    this.loading = true;
    this.errorMessage = '';
    this.changeDetector.markForCheck();
    this.api.list(this.activeResource.key).subscribe({
      next: (records) => {
        this.records = records;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = this.describeError(error);
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  saveRecord(): void {
    const payload: Record<string, string | number> = {};
    for (const field of this.activeResource.fields) {
      const value = this.draft[field.key];
      if (value === '' || value === undefined) {
        continue;
      }
      payload[field.key] = field.type === 'number' ? Number(value) : value;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const request = this.editingId === null
      ? this.api.create(this.activeResource.key, payload)
      : this.api.update(this.activeResource.key, this.editingId, payload);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = `${this.activeResource.label.slice(0, -1)} ${this.editingId === null ? 'created' : 'updated'}.`;
        this.resetForm();
        this.loadRecords();
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = this.describeError(error);
        this.saving = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  editRecord(record: ApiRecord): void {
    this.editingId = record.id;
    this.successMessage = '';
    this.errorMessage = '';
    this.draft = {};
    for (const field of this.activeResource.fields) {
      const value = record[field.key];
      this.draft[field.key] = field.key === 'password' ? '' : (value ?? '');
    }
  }

  deleteRecord(record: ApiRecord): void {
    if (!window.confirm(`Delete record #${record.id}? This cannot be undone.`)) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.api.delete(this.activeResource.key, record.id).subscribe({
      next: () => {
        this.successMessage = 'Record deleted.';
        this.loadRecords();
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = this.describeError(error);
        this.changeDetector.markForCheck();
      },
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.draft = {};
  }

  displayValue(record: ApiRecord, key: string): string {
    const value = record[key];
    return value === undefined || value === null || value === '' ? '—' : String(value);
  }

  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = (error.error as { message?: unknown } | null)?.message;
      if (Array.isArray(message)) {
        return message.join(', ');
      }
      if (typeof message === 'string') {
        return message;
      }
      return error.status === 0
        ? 'Cannot reach the API. Check that the backend is running at http://localhost:3001.'
        : `Request failed (${error.status}).`;
    }
    return 'An unexpected error occurred.';
  }
}
