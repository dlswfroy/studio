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

export const mockStudents: Student[] = [
    {
        id: '2406001',
        roll: '01',
        class: '06',
        name_bn: 'মোঃ আরিফুল ইসলাম',
        name_en: 'Md. Ariful Islam',
        f_name_bn: 'মোঃ আব্দুল্লাহ',
        f_name_en: 'Md. Abdullah',
        m_name_bn: 'মোছাঃ আমেনা বেগম',
        m_name_en: 'Most. Amena Begum',
        dob: '2012-01-15',
        brn: '20121234567890123',
        mobile: '01712345678',
        f_nid: '19801234567890',
        m_nid: '19851234567890',
        gender: 'পুরুষ',
        religion: 'ইসলাম',
        group: 'প্রযোজ্য নয়',
        cur_addr: { vill: 'গ্রাম', uni: 'ইউনিয়ন', post: 'ডাকঘর', upz: 'উপজেলা', dist: 'জেলা' },
        per_addr: { vill: 'গ্রাম', uni: 'ইউনিয়ন', post: 'ডাকঘর', upz: 'উপজেলা', dist: 'জেলা' },
        photo: studentPhoto,
    },
    {
        id: '2406002',
        roll: '02',
        class: '06',
        name_bn: 'সুমাইয়া আক্তার',
        name_en: 'Sumaiya Akter',
        f_name_bn: 'মোঃ কামাল হোসেন',
        f_name_en: 'Md. Kamal Hossain',
        m_name_bn: 'মোছাঃ فاطمة বেগম',
        m_name_en: 'Most. Fatima Begum',
        dob: '2012-03-20',
        brn: '20121234567890124',
        mobile: '01812345678',
        f_nid: '19791234567890',
        m_nid: '19861234567890',
        gender: 'মহিলা',
        religion: 'ইসলাম',
        group: 'প্রযোজ্য নয়',
        cur_addr: { vill: 'গ্রাম', uni: 'ইউনিয়ন', post: 'ডাকঘর', upz: 'উপজেলা', dist: 'জেলা' },
        per_addr: { vill: 'গ্রাম', uni: 'ইউনিয়ন', post: 'ডাকঘর', upz: 'উপজেলা', dist: 'জেলা' },
        photo: studentPhoto,
    },
     {
        id: '2407001',
        roll: '01',
        class: '07',
        name_bn: 'মোঃ রাশেদুল ইসলাম',
        name_en: 'Md. Rashedul Islam',
        f_name_bn: 'মোঃ আনোয়ার হোসেন',
        f_name_en: 'Md. Anowar Hossain',
        m_name_bn: 'মোছাঃ রাবেয়া বসরী',
        m_name_en: 'Most. Rabeya Bosri',
        dob: '2011-05-10',
        brn: '20111234567890125',
        mobile: '01912345678',
        f_nid: '19751234567890',
        m_nid: '19821234567890',
        gender: 'পুরুষ',
        religion: 'ইসলাম',
        group: 'প্রযোজ্য নয়',
        cur_addr: { vill: 'গ্রাম', uni: 'ইউনিয়ন', post: 'ডাকঘর', upz: 'উপজেলা', dist: 'জেলা' },
        per_addr: { vill: 'গ্রাম', uni: 'ইউনিয়ন', post: 'ডাকঘর', upz: 'উপজেলা', dist: 'জেলা' },
        photo: studentPhoto,
    }
];

export const mockStaff: Staff[] = [
    {
        id: 'STF001',
        name: 'মোঃ প্রধান শিক্ষক',
        desig: 'প্রধান শিক্ষক',
        edu: 'এম.এ, বি.এড',
        sub: 'বাংলা',
        dob: '1975-01-01',
        doj: '2010-01-01',
        photo: staffPhoto,
        userId: 'head_teacher',
        userPass: 'pass123',
        isVerified: true,
        permissions: ['ছাত্র তথ্য', 'নতুন ছাত্র', 'হাজিরা', 'শিক্ষক তথ্য', 'হিসাব', 'ফলাফল', 'আইডি কার্ড', 'মেসেজ', 'রিপোর্ট', 'সেটিং'],
    },
    {
        id: 'STF002',
        name: 'মোঃ সহকারী শিক্ষক',
        desig: 'সহকারী শিক্ষক',
        edu: 'বি.এস.সি',
        sub: 'গণিত',
        dob: '1985-05-10',
        doj: '2015-03-12',
        photo: staffPhoto,
        userId: 'math_teacher',
        userPass: 'pass456',
        isVerified: true,
        permissions: ['ছাত্র তথ্য', 'হাজিরা', 'ফলাফল'],
    }
];

export const mockCollections: Collection[] = [
    {
        txId: 1001,
        stdId: '2406001',
        date: '2024-07-10',
        month: 'জুলাই',
        total: 750,
        collector: 'মোঃ সহকারী শিক্ষক',
        details: { monthly: 500, exam: 250, admission: 0, session: 0, others: 0 }
    },
    {
        txId: 1002,
        stdId: '2406002',
        date: '2024-07-11',
        month: 'জুলাই',
        total: 750,
        collector: 'মোঃ সহকারী শিক্ষক',
        details: { monthly: 500, exam: 250, admission: 0, session: 0, others: 0 }
    }
];

export const mockAttendance: AttendanceRecord = {
    '2024-07-15_06': {
        '2406001': 'P',
        '2406002': 'A',
    },
    '2024-07-15_07': {
        '2407001': 'P'
    }
};
