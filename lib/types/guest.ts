export const GuestStatus = {
  MENUNGGU: 'MENUNGGU',
  SEDANG_DILAYANI: 'SEDANG_DILAYANI',
  SELESAI: 'SELESAI',
  DIBATALKAN: 'DIBATALKAN',
} as const;

export type GuestStatus = (typeof GuestStatus)[keyof typeof GuestStatus];

export interface GuestVisitRecord {
  id: string;
  nim: string;
  name: string;
  studyProgram: string;
  faculty: string | null;
  phone: string | null;
  purpose: string;
  notes: string | null;
  status: GuestStatus;
  queueNumber: string | null;
  counter: string | null;
  servedBy: string | null;
  visitDate: Date;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
