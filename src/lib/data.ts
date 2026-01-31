import type { Student, Staff, SchoolConfig, Collection, AttendanceRecord } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const schoolLogo = PlaceHolderImages.find(img => img.id === 'school_logo')?.imageUrl || '';

export const schoolConfig: SchoolConfig = {
  name: 'আমার স্কুল',
  eiin: 'XXXXXX',
  code: 'XXXX',
  addr: 'স্কুলের ঠিকানা',
  logo: schoolLogo,
};

export const mockStudents: Student[] = [];

export const mockStaff: Staff[] = [];

export const mockCollections: Collection[] = [];

export const mockAttendance: AttendanceRecord = {};
