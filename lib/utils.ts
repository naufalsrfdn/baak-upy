import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateIndo(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function formatShortDate(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatTime(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d) + ' WIB';
}

export function formatDateTimeIndo(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${formatDateIndo(d)}, ${formatTime(d)}`;
}

export interface AttachmentItem {
  name: string;
  url: string;
}

export function parseAttachments(
  attachmentUrl?: string | null,
  attachmentName?: string | null
): AttachmentItem[] {
  if (!attachmentUrl || !attachmentUrl.trim()) return [];

  const trimmed = attachmentUrl.trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item) => item && typeof item.url === 'string' && item.url.trim().length > 0)
          .map((item, idx) => ({
            name: (item.name && item.name.trim()) || `Lampiran ${idx + 1}`,
            url: item.url.trim(),
          }));
      }
    } catch {
      // Fallback if JSON parsing fails
    }
  }

  return [
    {
      name: (attachmentName && attachmentName.trim()) || 'Lampiran',
      url: trimmed,
    },
  ];
}

