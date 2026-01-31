import type { Student, Staff, SchoolConfig, Collection, AttendanceRecord } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const schoolLogo = PlaceHolderImages.find(img => img.id === 'school_logo')?.imageUrl || '';
const studentPhoto = PlaceHolderImages.find(img => img.id === 'student_photo_placeholder')?.imageUrl || '';
const staffPhoto = PlaceHolderImages.find(img => img.id === 'staff_photo_placeholder')?.imageUrl || '';


export const schoolConfig: SchoolConfig = {
  name: 'আমার স্কুল',
  eiin: '123456',
  code: '7890',
  addr: 'বীরগঞ্জ, দিনাজপুর',
  logo: schoolLogo,
};

export const mockStudents: Student[] = [];

export const mockStaff: Staff[] = [];

export const mockCollections: Collection[] = [];

export const mockAttendance: AttendanceRecord = {};
