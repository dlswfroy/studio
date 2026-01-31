import type { Student, Staff, SchoolConfig, Collection, AttendanceRecord } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const schoolLogo = PlaceHolderImages.find(img => img.id === 'school_logo')?.imageUrl || '';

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
        roll: '01',
        class: '06',
        name_bn: 'আরিফ ইসলাম',
        name_en: 'Arif Islam',
        f_name_bn: 'মোঃ রফিকুল ইসলাম',
        f_name_en: "Md. Rafiqul Islam",
        m_name_bn: 'মোছাঃ আনোয়ারা বেগম',
        m_name_en: "Mosammat Anowara Begum",
        dob: '2012-01-15',
        brn: '20129876543210123',
        mobile: '01712345678',
        f_nid: '19801234567890',
        m_nid: '19851234567891',
        gender: 'পুরুষ',
        religion: 'ইসলাম',
        group: 'প্রযোজ্য নয়',
        cur_addr: { vill: 'মজাতপুর', uni: 'বীরগঞ্জ', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        per_addr: { vill: 'মজাতপুর', uni: 'বীরগঞ্জ', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        photo: PlaceHolderImages.find(i=>i.id === "student_photo_placeholder")?.imageUrl || ''
    },
    {
        id: '24070002',
        roll: '02',
        class: '07',
        name_bn: 'সুমি আক্তার',
        name_en: 'Sumi Akter',
        f_name_bn: 'মোঃ আব্দুল করিম',
        f_name_en: 'Md. Abdul Karim',
        m_name_bn: 'মোছাঃ فاطمہ বেগম',
        m_name_en: 'Mosammat Fatima Begum',
        dob: '2011-03-20',
        brn: '20119876543210124',
        mobile: '01812345679',
        f_nid: '19781234567892',
        m_nid: '19831234567893',
        gender: 'মহিলা',
        religion: 'ইসলাম',
        group: 'প্রযোজ্য নয়',
        cur_addr: { vill: 'পলাশবাড়ী', uni: 'বীরগঞ্জ', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        per_addr: { vill: 'পলাশবাড়ী', uni: 'বীরগঞ্জ', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        photo: 'https://picsum.photos/seed/student2/100/100'
    },
    {
        id: '24080003',
        roll: '03',
        class: '08',
        name_bn: 'বিপ্লব চন্দ্র রায়',
        name_en: 'Biplob Chandra Roy',
        f_name_bn: 'হরেন্দ্র নাথ রায়',
        f_name_en: 'Horendra Nath Roy',
        m_name_bn: 'গীতা রাণী রায়',
        m_name_en: 'Gita Rani Roy',
        dob: '2010-05-10',
        brn: '20109876543210125',
        mobile: '01912345680',
        f_nid: '19751234567894',
        m_nid: '19801234567895',
        gender: 'পুরুষ',
        religion: 'হিন্দু',
        group: 'প্রযোজ্য নয়',
        cur_addr: { vill: 'শতগ্রাম', uni: 'শতগ্রাম', post: 'শতগ্রাম', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        per_addr: { vill: 'শতগ্রাম', uni: 'শতগ্রাম', post: 'শতগ্রাম', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        photo: 'https://picsum.photos/seed/student3/100/100'
    },
    {
        id: '24090001',
        roll: '01',
        class: '09',
        name_bn: 'ফারজানা ইয়াসমিন',
        name_en: 'Farzana Yasmin',
        f_name_bn: 'মোঃ লুৎফর রহমান',
        f_name_en: 'Md. Lutfor Rahman',
        m_name_bn: 'মোছাঃ শাহানাজ পারভীন',
        m_name_en: 'Mosammat Shahanaz Parvin',
        dob: '2009-02-25',
        brn: '20099876543210126',
        mobile: '01512345681',
        f_nid: '19721234567896',
        m_nid: '19771234567897',
        gender: 'মহিলা',
        religion: 'ইসলাম',
        group: 'বিজ্ঞান',
        cur_addr: { vill: 'সুজালপুর', uni: 'সুজালপুর', post: 'সুজালপুর', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        per_addr: { vill: 'সুজালপুর', uni: 'সুজালপুর', post: 'সুজালপুর', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        photo: 'https://picsum.photos/seed/student4/100/100'
    },
    {
        id: '24100005',
        roll: '05',
        class: '10',
        name_bn: 'মোঃ রাশেদুল ইসলাম',
        name_en: 'Md. Rashedul Islam',
        f_name_bn: 'মোঃ মোকছেদ আলী',
        f_name_en: 'Md. Mokshed Ali',
        m_name_bn: 'মোছাঃ রাবেয়া খাতুন',
        m_name_en: 'Mosammat Rabeya Khatun',
        dob: '2008-11-30',
        brn: '20089876543210127',
        mobile: '01777345682',
        f_nid: '19701234567898',
        m_nid: '19751234567899',
        gender: 'পুরুষ',
        religion: 'ইসলাম',
        group: 'বিজ্ঞান',
        cur_addr: { vill: 'চৌরঙ্গী', uni: 'নিজপাড়া', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        per_addr: { vill: 'চৌরঙ্গী', uni: 'নিজপাড়া', post: 'বীরগঞ্জ', upz: 'বীরগঞ্জ', dist: 'দিনাজপুর' },
        photo: 'https://picsum.photos/seed/student5/100/100'
    }
];

export const mockStaff: Staff[] = [
    {
        id: 'STF001',
        name: 'মোঃ গোলাম মোস্তফা',
        desig: 'প্রধান শিক্ষক',
        edu: 'এম.এ, বি.এড',
        sub: 'বাংলা',
        dob: '1975-04-12',
        doj: '2010-01-15',
        photo: 'https://picsum.photos/seed/staff1/100/100',
        userId: 'headmaster',
        userPass: 'pass123',
        isVerified: true,
        permissions: ['শিক্ষার্থী তথ্য', 'নতুন শিক্ষার্থী', 'ডিজিটাল হাজিরা', 'শিক্ষক ও কর্মচারী', 'হিসাব', 'ফলাফল', 'আইডি কার্ড', 'মেসেজ', 'রিপোর্ট', 'সেটিং']
    },
    {
        id: 'STF002',
        name: 'জনাব আহমদ হোসেন',
        desig: 'সহকারী শিক্ষক',
        edu: 'বি.এস.সি',
        sub: 'গণিত',
        dob: '1982-08-25',
        doj: '2015-05-20',
        photo: 'https://picsum.photos/seed/staff2/100/100',
        userId: 'ahmed.h',
        userPass: 'pass456',
        isVerified: true,
        permissions: ['শিক্ষার্থী তথ্য', 'ডিজিটাল হাজিরা', 'ফলাফল']
    },
     {
        id: 'STF003',
        name: 'মোছাঃ সেলিনা আক্তার',
        desig: 'সহকারী শিক্ষক',
        edu: 'এম.এস.এস',
        sub: 'ইংরেজি',
        dob: '1985-11-05',
        doj: '2016-07-01',
        photo: 'https://picsum.photos/seed/staff3/100/100',
        userId: 'selina.a',
        userPass: 'pass789',
        isVerified: true,
        permissions: ['শিক্ষার্থী তথ্য', 'ডিজিটাল হাজিরা']
    },
     {
        id: 'STF004',
        name: 'অপূর্ব কুমার রায়',
        desig: 'অফিস সহকারী',
        edu: 'এইচ.এস.সি',
        sub: 'অফিস',
        dob: '1990-01-01',
        doj: '2018-02-11',
        photo: PlaceHolderImages.find(i=>i.id === "staff_photo_placeholder")?.imageUrl || '',
        userId: 'apurba.k',
        userPass: 'pass101',
        isVerified: false,
        permissions: ['হিসাব', 'নতুন শিক্ষার্থী']
    }
];

export const mockCollections: Collection[] = [
    { txId: 101, stdId: '24060001', date: '2024-07-01', month: 'জুলাই', total: 750, collector: 'অপূর্ব কুমার রায়', details: {monthly: 500, exam: 250, admission: 0, session: 0, others: 0}},
    { txId: 102, stdId: '24070002', date: '2024-07-01', month: 'জুলাই', total: 750, collector: 'অপূর্ব কুমার রায়', details: {monthly: 500, exam: 250, admission: 0, session: 0, others: 0}},
    { txId: 103, stdId: '24080003', date: '2024-07-02', month: 'জুলাই', total: 1250, collector: 'অপূর্ব কুমার রায়', details: {monthly: 500, exam: 250, admission: 500, session: 0, others: 0}},
    { txId: 104, stdId: '24090001', date: '2024-07-03', month: 'জুলাই', total: 750, collector: 'অপূর্ব কুমার রায়', details: {monthly: 500, exam: 250, admission: 0, session: 0, others: 0}},
    { txId: 105, stdId: '24100005', date: '2024-07-05', month: 'জুলাই', total: 1750, collector: 'অপূর্ব কুমার রায়', details: {monthly: 500, exam: 250, admission: 0, session: 1000, others: 0}},
];

export const mockAttendance: AttendanceRecord = {
    "2024-07-28_06": {
        "24060001": "P",
    },
    "2024-07-28_07": {
        "24070002": "A",
    },
     "2024-07-28_08": {
        "24080003": "P",
    },
     "2024-07-28_09": {
        "24090001": "P",
    },
     "2024-07-28_10": {
        "24100005": "A",
    }
};
