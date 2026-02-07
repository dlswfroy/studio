import type { SchoolConfig } from '@/lib/types';
import { PlaceHolderImages } from './placeholder-images';

const schoolLogo = PlaceHolderImages.find(img => img.id === 'school_logo');
const staffPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'staff_photo_placeholder');

export const schoolConfig: SchoolConfig = {
  name: 'বীরগঞ্জ পৌর উচ্চ বিদ্যালয়',
  established: '২০১৯',
  eiin: '000000',
  code: '0000',
  addr: 'বীরগঞ্জ, দিনাজপুর',
  mobile: '01000000000',
  logo: schoolLogo?.imageUrl || '/school-logo.png',
  adminUsername: 'admin',
  adminPassword: '1234',
  adminName: 'প্রধান অ্যাডমিন',
  adminDesig: 'প্রধান শিক্ষক',
  adminMobile: '01234567890',
  adminPhoto: staffPhotoPlaceholder?.imageUrl || '',
};
