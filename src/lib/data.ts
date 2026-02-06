import type { SchoolConfig } from '@/lib/types';
import { PlaceHolderImages } from './placeholder-images';

const schoolLogo = PlaceHolderImages.find(img => img.id === 'school_logo');

export const schoolConfig: SchoolConfig = {
  name: 'বীরগঞ্জ পৌর উচ্চ বিদ্যালয়',
  established: '২০১৯',
  eiin: '000000',
  code: '0000',
  addr: 'বীরগঞ্জ, দিনাজপুর',
  mobile: '01000000000',
  logo: schoolLogo?.imageUrl || '/school-logo.png',
  adminUsername: 'admin',
  adminPassword: 'password',
};
