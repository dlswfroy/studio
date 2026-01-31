import type { Student, Staff, SchoolConfig, Collection, AttendanceRecord } from '@/lib/types';

export const schoolConfig: SchoolConfig = {
  name: 'বীরগঞ্জ পৌর উচ্চ বিদ্যালয়',
  established: '২০১৯',
  eiin: '123456',
  code: '7890',
  addr: 'বীরগঞ্জ, দিনাজপুর',
  mobile: '01234567890',
  logo: '/school-logo.png',
};

export const mockStudents: Student[] = [];

export const mockStaff: Staff[] = [];

export const mockCollections: Collection[] = [];

export const mockAttendance: AttendanceRecord = {};
