import type { Student, Staff, SchoolConfig, Collection, AttendanceRecord } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const schoolLogo = PlaceHolderImages.find(img => img.id === 'school_logo')?.imageUrl || '';
const studentPhoto = PlaceHolderImages.find(img => img.id === 'student_photo_placeholder')?.imageUrl || '';
const staffPhoto = PlaceHolderImages.find(img => img.id === 'staff_photo_placeholder')?.imageUrl || '';

export const schoolConfig: SchoolConfig = {
  name: 'বীরগঞ্জ পৌর উচ্চ বিদ্যালয়',
  eiin: '123456',
  code: '7890',
  addr: 'বীরগঞ্জ, দিনাজপুর',
  logo: schoolLogo,
};

export const mockStudents: Student[] = [
  {
    id: '24060001',
    roll: '1',
    class: '06',
    name_bn: 'মোঃ আব্দুল্লাহ',
    name_en: 'Md. Abdullah',
    f_name_bn: 'মোঃ রহমান',
    f_name_en: 'Md. Rahman',
    m_name_bn: 'আছিয়া বেগম',
    m_name_en: 'Achia Begum',
    dob: '2012-01-15',
    brn: '20121234567890123',
    mobile: '01712345678',
    f_nid: '1234567890',
    m_nid: '0987654321',
    gender: 'পুরুষ',
    religion: 'ইসলাম',
    group: 'প্রযোজ্য নয়',
    cur_addr: { vill: 'ওয়ার্ড-১', uni: 'বীরগঞ্জ পৌরসভা', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
    per_addr: { vill: 'ওয়ার্ড-১', uni: 'বীরগঞ্জ পৌরসভা', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
    photo: `https://picsum.photos/seed/std1/150/150`,
    present: 18,
    absent: 2,
    totalPaid: 2500,
  },
  {
    id: '24100002',
    roll: '2',
    class: '10',
    name_bn: 'ফাতেমা আক্তার',
    name_en: 'Fatema Akter',
    f_name_bn: 'মোঃ জামাল',
    f_name_en: 'Md. Jamal',
    m_name_bn: 'রাবেয়া খাতুন',
    m_name_en: 'Rabeya Khatun',
    dob: '2008-05-20',
    brn: '20081234567890124',
    mobile: '01812345679',
    f_nid: '1234567891',
    m_nid: '0987654322',
    gender: 'মহিলা',
    religion: 'ইসলাম',
    group: 'বিজ্ঞান',
    cur_addr: { vill: 'ওয়ার্ড-২', uni: 'বীরগঞ্জ পৌরসভা', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
    per_addr: { vill: 'ওয়ার্ড-২', uni: 'বীরগঞ্জ পৌরসভা', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
    photo: `https://picsum.photos/seed/std2/150/150`,
    present: 20,
    absent: 0,
    totalPaid: 5500,
  },
];

export const mockStaff: Staff[] = [
  {
    id: 'STF-1672531200000',
    name: 'মোঃ শফিকুল ইসলাম',
    desig: 'প্রধান শিক্ষক',
    edu: 'এম.এ, বি.এড',
    sub: 'ব্যবস্থাপনা',
    dob: '1975-03-10',
    doj: '2010-01-15',
    photo: `https://picsum.photos/seed/staff1/150/150`,
    userId: 'headmaster',
    userPass: 'pass123',
    isVerified: true,
    permissions: ['ছাত্র তথ্য', 'নতুন ছাত্র', 'হাজিরা', 'শিক্ষক তথ্য', 'হিসাব', 'ফলাফল', 'আইডি কার্ড', 'মেসেজ', 'রিপোর্ট', 'সেটিং', 'ইনপুট ও এডিট'],
  },
  {
    id: 'STF-1672531200001',
    name: 'জনাব রফিকুল আলম',
    desig: 'সহকারী শিক্ষক',
    edu: 'বি.এস.সি (গণিত)',
    sub: 'গণিত',
    dob: '1985-08-22',
    doj: '2015-07-20',
    photo: `https://picsum.photos/seed/staff2/150/150`,
    userId: 'rafiq_sir',
    userPass: 'pass456',
    isVerified: true,
    permissions: ['হাজিরা', 'ফলাফল', 'ছাত্র তথ্য', 'ইনপুট শুধু'],
  },
];

export const mockCollections: Collection[] = [
    {
      txId: 1704067200000,
      stdId: '24100002',
      date: '2024-01-01',
      month: 'জানুয়ারি',
      total: 1200,
      collector: 'জনাব রফিকুল আলম',
      details: { monthly: 500, exam: 500, admission: 0, session: 200, others: 0 }
    }
];

export const mockAttendance: AttendanceRecord = {
    '2024-07-28_06': {
        '24060001': 'P'
    },
    '2024-07-28_10': {
        '24100002': 'A'
    }
}
