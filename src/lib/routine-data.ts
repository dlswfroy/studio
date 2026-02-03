
type RoutineEntry = {
    classId: string;
    day: string;
    period: string;
    subject: string;
    teacherName: string;
    subject2?: string;
    teacherName2?: string;
    startTime: string;
    endTime: string;
};

export const defaultRoutine: RoutineEntry[] = [
    // রবিবার
    { day: 'রবিবার', period: '১ম', classId: '6', subject: 'বাংলা প্রথম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '10:30', endTime: '11:20' },
    { day: 'রবিবার', period: '১ম', classId: '7', subject: 'ইংরেজী প্রথম', teacherName: 'মো: আরিফুর রহমান', startTime: '10:30', endTime: '11:20' },
    { day: 'রবিবার', period: '১ম', classId: '8', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'রবিবার', period: '১ম', classId: '9', subject: 'বাংলা প্রথম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '10:30', endTime: '11:20' },
    { day: 'রবিবার', period: '১ম', classId: '10', subject: 'ইংরেজী প্রথম', teacherName: 'মো: আরিফুর রহমান', startTime: '10:30', endTime: '11:20' },

    { day: 'রবিবার', period: '২য়', classId: '6', subject: 'ইংরেজী প্রথম', teacherName: 'মো: আরিফুর রহমান', startTime: '11:20', endTime: '12:10' },
    { day: 'রবিবার', period: '২য়', classId: '7', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'রবিবার', period: '২য়', classId: '8', subject: 'বাংলা প্রথম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '11:20', endTime: '12:10' },
    { day: 'রবিবার', period: '২য়', classId: '9', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'রবিবার', period: '২য়', classId: '10', subject: 'বাংলা প্রথম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '11:20', endTime: '12:10' },

    { day: 'রবিবার', period: '৩য়', classId: '6', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '12:10', endTime: '13:00' },
    { day: 'রবিবার', period: '৩য়', classId: '7', subject: 'বাংলা প্রথম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '12:10', endTime: '13:00' },
    { day: 'রবিবার', period: '৩য়', classId: '8', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '12:10', endTime: '13:00' },
    { day: 'রবিবার', period: '৩য়', classId: '9', subject: 'তথ্য ও যোগাযোগ প্রযুক্তি', teacherName: 'সারমিন আক্তার', startTime: '12:10', endTime: '13:00' },
    { day: 'রবিবার', period: '৩য়', classId: '10', subject: 'তথ্য ও যোগাযোগ প্রযুক্তি', teacherName: 'সারমিন আক্তার', startTime: '12:10', endTime: '13:00' },

    { day: 'রবিবার', period: '৪র্থ', classId: '6', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'আনিছুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '13:00', endTime: '13:50' },
    { day: 'রবিবার', period: '৪র্থ', classId: '7', subject: 'শারিরীক শিক্ষা', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '13:00', endTime: '13:50' },
    { day: 'রবিবার', period: '৪র্থ', classId: '8', subject: 'কৃষি শিক্ষা', teacherName: 'জান্নাতুন', startTime: '13:00', endTime: '13:50' },
    { day: 'রবিবার', period: '৪র্থ', classId: '9', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', subject2: 'সাধারন বিজ্ঞান', teacherName2: 'শান্তি আরা', startTime: '13:00', endTime: '13:50' },
    { day: 'রবিবার', period: '৪র্থ', classId: '10', subject: 'রসায়ন', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '13:00', endTime: '13:50', subject2: 'ভূগোল ও পরিবেশ', teacherName2: 'সারমিন আক্তার'},

    { day: 'রবিবার', period: '৫ম', classId: '6', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '14:30', endTime: '15:20' },
    { day: 'রবিবার', period: '৫ম', classId: '7', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '14:30', endTime: '15:20' },
    { day: 'রবিবার', period: '৫ম', classId: '8', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', startTime: '14:30', endTime: '15:20' },
    { day: 'রবিবার', period: '৫ম', classId: '9', subject: 'জীব বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '14:30', endTime: '15:20', subject2: 'পৌরনীতি ও নাগরিকতা', teacherName2: 'জান্নাতুন' },
    { day: 'রবিবার', period: '৫ম', classId: '10', subject: 'পদার্থ', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '14:30', endTime: '15:20', subject2: 'ইতিহাস ও বিশ্ব সভ্যতা', teacherName2: 'জান্নাতুন' },

    { day: 'রবিবার', period: '৬ষ্ঠ', classId: '6', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', startTime: '15:20', endTime: '16:10' },
    { day: 'রবিবার', period: '৬ষ্ঠ', classId: '7', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', startTime: '15:20', endTime: '16:10' },
    { day: 'রবিবার', period: '৬ষ্ঠ', classId: '8', subject: 'শারিরিক শিক্ষা', teacherName: 'নীলা রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'রবিবার', period: '৬ষ্ঠ', classId: '9', subject: 'পৌরনীতি ও নাগরিকতা', teacherName: 'জান্নাতুন', startTime: '15:20', endTime: '16:10' },
    { day: 'রবিবার', period: '৬ষ্ঠ', classId: '10', subject: 'ভূগোল ও পরিবেশ', teacherName: 'সারমিন আক্তার', startTime: '15:20', endTime: '16:10', subject2: 'রসায়ন', teacherName2: 'ধনঞ্জয় কুমার রায়' },
    
    { day: 'রবিবার', period: '৭ম', classId: '6', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'রবিবার', period: '৭ম', classId: '7', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '16:10', endTime: '17:00' },
    { day: 'রবিবার', period: '৭ম', classId: '8', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'রবিবার', period: '৭ম', classId: '9', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '16:10', endTime: '17:00' },
    { day: 'রবিবার', period: '৭ম', classId: '10', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '16:10', endTime: '17:00' },

    // সোমবার
    { day: 'সোমবার', period: '১ম', classId: '6', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '10:30', endTime: '11:20' },
    { day: 'সোমবার', period: '১ম', classId: '7', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '10:30', endTime: '11:20' },
    { day: 'সোমবার', period: '১ম', classId: '8', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'সোমবার', period: '১ম', classId: '9', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '10:30', endTime: '11:20' },
    { day: 'সোমবার', period: '১ম', classId: '10', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '10:30', endTime: '11:20' },

    { day: 'সোমবার', period: '২য়', classId: '6', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'সোমবার', period: '২য়', classId: '7', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'সোমবার', period: '২য়', classId: '8', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'সোমবার', period: '২য়', classId: '9', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'সোমবার', period: '২য়', classId: '10', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'মো: আরিফুর রহমান', startTime: '11:20', endTime: '12:10' },

    { day: 'সোমবার', period: '৩য়', classId: '6', subject: 'তথ্য ও যোগাযোগ প্রযুক্তি', teacherName: 'সারমিন আক্তার', startTime: '12:10', endTime: '13:00' },
    { day: 'সোমবার', period: '৩য়', classId: '7', subject: 'তথ্য ও যোগাযোগ প্রযুক্তি', teacherName: 'সারমিন আক্তার', startTime: '12:10', endTime: '13:00' },
    { day: 'সোমবার', period: '৩য়', classId: '8', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '12:10', endTime: '13:00' },
    { day: 'সোমবার', period: '৩য়', classId: '9', subject: 'পদার্থ', teacherName: 'ধনঞ্জয় কুমার রায়', subject2: 'ইতিহাস ও বিশ্ব সভ্যতা', teacherName2: 'জান্নাতুন', startTime: '12:10', endTime: '13:00' },
    { day: 'সোমবার', period: '৩য়', classId: '10', subject: 'জীব বিজ্ঞান', teacherName: 'শান্তি আরা', subject2: 'পৌরনীতি ও নাগরিকতা', teacherName2: 'জান্নাতুন', startTime: '12:10', endTime: '13:00' },

    { day: 'সোমবার', period: '৪র্থ', classId: '6', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '13:00', endTime: '13:50' },
    { day: 'সোমবার', period: '৪র্থ', classId: '7', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '13:00', endTime: '13:50' },
    { day: 'সোমবার', period: '৪র্থ', classId: '8', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', startTime: '13:00', endTime: '13:50' },
    { day: 'সোমবার', period: '৪র্থ', classId: '9', subject: 'ভূগোল ও পরিবেশ', teacherName: 'সারমিন আক্তার', subject2: 'রসায়ন', teacherName2: 'ধনঞ্জয় কুমার রায়', startTime: '13:00', endTime: '13:50' },
    { day: 'সোমবার', period: '৪র্থ', classId: '10', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', subject2: 'সাধারন বিজ্ঞান', teacherName2: 'শান্তি আরা', startTime: '13:00', endTime: '13:50' },

    { day: 'সোমবার', period: '৫ম', classId: '6', subject: 'কৃষি শিক্ষা', teacherName: 'জান্নাতুন', startTime: '14:30', endTime: '15:20' },
    { day: 'সোমবার', period: '৫ম', classId: '7', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'আনিছুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '14:30', endTime: '15:20' },
    { day: 'সোমবার', period: '৫ম', classId: '8', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '14:30', endTime: '15:20' },
    { day: 'সোমবার', period: '৫ম', classId: '9', subject: 'উচ্চতর গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', subject2: 'কৃষি শিক্ষা', teacherName2: 'মোঃ মাহাবুর রহমান', startTime: '14:30', endTime: '15:20' },
    { day: 'সোমবার', period: '৫ম', classId: '10', subject: 'ইতিহাস ও বিশ্ব সভ্যতা', teacherName: 'জান্নাতুন', startTime: '14:30', endTime: '15:20', subject2: 'পদার্থ', teacherName2: 'ধনঞ্জয় কুমার রায়' },
    
    { day: 'সোমবার', period: '৬ষ্ঠ', classId: '6', subject: 'শারিরিক শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', startTime: '15:20', endTime: '16:10' },
    { day: 'সোমবার', period: '৬ষ্ঠ', classId: '7', subject: 'কৃষি শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', startTime: '15:20', endTime: '16:10' },
    { day: 'সোমবার', period: '৬ষ্ঠ', classId: '8', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '15:20', endTime: '16:10' },
    { day: 'সোমবার', period: '৬ষ্ঠ', classId: '9', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'সোমবার', period: '৬ষ্ঠ', classId: '10', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '15:20', endTime: '16:10' },

    { day: 'সোমবার', period: '৭ম', classId: '6', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'সোমবার', period: '৭ম', classId: '7', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '16:10', endTime: '17:00' },
    { day: 'সোমবার', period: '৭ম', classId: '8', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '16:10', endTime: '17:00' },
    { day: 'সোমবার', period: '৭ম', classId: '9', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'সোমবার', period: '৭ম', classId: '10', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '16:10', endTime: '17:00' },

    // মঙ্গলবার
    { day: 'মঙ্গলবার', period: '১ম', classId: '6', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'মঙ্গলবার', period: '১ম', classId: '7', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '10:30', endTime: '11:20' },
    { day: 'মঙ্গলবার', period: '১ম', classId: '8', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '10:30', endTime: '11:20' },
    { day: 'মঙ্গলবার', period: '১ম', classId: '9', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'মঙ্গলবার', period: '১ম', classId: '10', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '10:30', endTime: '11:20' },

    { day: 'মঙ্গলবার', period: '২য়', classId: '6', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '11:20', endTime: '12:10' },
    { day: 'মঙ্গলবার', period: '২য়', classId: '7', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'মঙ্গলবার', period: '২য়', classId: '8', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '11:20', endTime: '12:10' },
    { day: 'মঙ্গলবার', period: '২য়', classId: '9', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'মো: আরিফুর রহমান', startTime: '11:20', endTime: '12:10' },
    { day: 'মঙ্গলবার', period: '২য়', classId: '10', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '11:20', endTime: '12:10' },

    { day: 'মঙ্গলবার', period: '৩য়', classId: '6', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', startTime: '12:10', endTime: '13:00' },
    { day: 'মঙ্গলবার', period: '৩য়', classId: '7', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', startTime: '12:10', endTime: '13:00' },
    { day: 'মঙ্গলবার', period: '৩য়', classId: '8', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '12:10', endTime: '13:00' },
    { day: 'মঙ্গলবার', period: '৩য়', classId: '9', subject: 'রসায়ন', teacherName: 'ধনঞ্জয় কুমার রায়', subject2: 'ভূগোল ও পরিবেশ', teacherName2: 'সারমিন আক্তার', startTime: '12:10', endTime: '13:00' },
    { day: 'মঙ্গলবার', period: '৩য়', classId: '10', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '12:10', endTime: '13:00' },
    
    { day: 'মঙ্গলবার', period: '৪র্থ', classId: '6', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '13:00', endTime: '13:50' },
    { day: 'মঙ্গলবার', period: '৪র্থ', classId: '7', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '13:00', endTime: '13:50' },
    { day: 'মঙ্গলবার', period: '৪র্থ', classId: '8', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '13:00', endTime: '13:50' },
    { day: 'মঙ্গলবার', period: '৪র্থ', classId: '9', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '13:00', endTime: '13:50' },
    { day: 'মঙ্গলবার', period: '৪র্থ', classId: '10', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '13:00', endTime: '13:50' },

    { day: 'মঙ্গলবার', period: '৫ম', classId: '6', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '14:30', endTime: '15:20' },
    { day: 'মঙ্গলবার', period: '৫ম', classId: '7', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '14:30', endTime: '15:20' },
    { day: 'মঙ্গলবার', period: '৫ম', classId: '8', subject: 'কৃষি শিক্ষা', teacherName: 'জান্নাতুন', startTime: '14:30', endTime: '15:20' },
    { day: 'মঙ্গলবার', period: '৫ম', classId: '9', subject: 'কৃষি শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', subject2: 'উচ্চতর গণিত', teacherName2: 'ধনঞ্জয় কুমার রায়', startTime: '14:30', endTime: '15:20' },
    { day: 'মঙ্গলবার', period: '৫ম', classId: '10', subject: 'কৃষি শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', startTime: '14:30', endTime: '15:20' },

    { day: 'মঙ্গলবার', period: '৬ষ্ঠ', classId: '6', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'মঙ্গলবার', period: '৬ষ্ঠ', classId: '7', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'মঙ্গলবার', period: '৬ষ্ঠ', classId: '8', subject: 'তথ্য ও যোগাযোগ প্রযুক্তি', teacherName: 'সারমিন আক্তার', startTime: '15:20', endTime: '16:10' },
    { day: 'মঙ্গলবার', period: '৬ষ্ঠ', classId: '9', subject: 'ইতিহাস ও বিশ্ব সভ্যতা', teacherName: 'জান্নাতুন', subject2: 'পদার্থ', teacherName2: 'ধনঞ্জয় কুমার রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'মঙ্গলবার', period: '৬ষ্ঠ', classId: '10', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', subject2: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName2: 'আনিছুর রহমান', startTime: '15:20', endTime: '16:10' },

    { day: 'মঙ্গলবার', period: '৭ম', classId: '6', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '16:10', endTime: '17:00' },
    { day: 'মঙ্গলবার', period: '৭ম', classId: '7', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'মঙ্গলবার', period: '৭ম', classId: '8', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'মঙ্গলবার', period: '৭ম', classId: '9', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '16:10', endTime: '17:00' },
    { day: 'মঙ্গলবার', period: '৭ম', classId: '10', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '16:10', endTime: '17:00' },

    // বুধবার
    { day: 'বুধবার', period: '১ম', classId: '6', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'বুধবার', period: '১ম', classId: '7', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'বুধবার', period: '১ম', classId: '8', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '10:30', endTime: '11:20' },
    { day: 'বুধবার', period: '১ম', classId: '9', subject: 'ভূগোল ও পরিবেশ', teacherName: 'সারমিন আক্তার', subject2: 'রসায়ন', teacherName2: 'ধনঞ্জয় কুমার রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'বুধবার', period: '১ম', classId: '10', subject: 'পদার্থ', teacherName: 'ধনঞ্জয় কুমার রায়', subject2: 'ইতিহাস ও বিশ্ব সভ্যতা', teacherName2: 'জান্নাতুন', startTime: '10:30', endTime: '11:20' },

    { day: 'বুধবার', period: '২য়', classId: '6', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '11:20', endTime: '12:10' },
    { day: 'বুধবার', period: '২য়', classId: '7', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '11:20', endTime: '12:10' },
    { day: 'বুধবার', period: '২য়', classId: '8', subject: 'বাংলা দ্বিতীয়', teacherName: 'যুধিষ্ঠির চন্দ্র রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'বুধবার', period: '২য়', classId: '9', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '11:20', endTime: '12:10' },
    { day: 'বুধবার', period: '২য়', classId: '10', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '11:20', endTime: '12:10' },
    
    { day: 'বুধবার', period: '৩য়', classId: '6', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'আনিছুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '12:10', endTime: '13:00' },
    { day: 'বুধবার', period: '৩য়', classId: '7', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', startTime: '12:10', endTime: '13:00' },
    { day: 'বুধবার', period: '৩য়', classId: '8', subject: 'ইংরেজী দ্বিতীয়', teacherName: 'মো: আরিফুর রহমান', startTime: '12:10', endTime: '13:00' },
    { day: 'বুধবার', period: '৩য়', classId: '9', subject: 'সাধারন বিজ্ঞান', teacherName: 'শান্তি আরা', subject2: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName2: 'আনিছুর রহমান', startTime: '12:10', endTime: '13:00' },
    { day: 'বুধবার', period: '৩য়', classId: '10', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', subject2: 'সাধারন বিজ্ঞান', teacherName2: 'শান্তি আরা', startTime: '12:10', endTime: '13:00' },

    { day: 'বুধবার', period: '৪র্থ', classId: '6', subject: 'কৃষি শিক্ষা', teacherName: 'জান্নাতুন', startTime: '13:00', endTime: '13:50' },
    { day: 'বুধবার', period: '৪র্থ', classId: '7', subject: 'শারিরীক শিক্ষা', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '13:00', endTime: '13:50' },
    { day: 'বুধবার', period: '৪র্থ', classId: '8', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '13:00', endTime: '13:50' },
    { day: 'বুধবার', period: '৪র্থ', classId: '9', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '13:00', endTime: '13:50' },
    { day: 'বুধবার', period: '৪র্থ', classId: '10', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '13:00', endTime: '13:50' },

    { day: 'বুধবার', period: '৫ম', classId: '6', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '14:30', endTime: '15:20' },
    { day: 'বুধবার', period: '৫ম', classId: '7', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '14:30', endTime: '15:20' },
    { day: 'বুধবার', period: '৫ম', classId: '8', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '14:30', endTime: '15:20' },
    { day: 'বুধবার', period: '৫ম', classId: '9', subject: 'পৌরনীতি ও নাগরিকতা', teacherName: 'জান্নাতুন', subject2: 'জীব বিজ্ঞান', teacherName2: 'শান্তি আরা', startTime: '14:30', endTime: '15:20' },
    { day: 'বুধবার', period: '৫ম', classId: '10', 'subject': 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', 'teacherName': 'মোঃ মাহাবুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '14:30', endTime: '15:20' },
    
    { day: 'বুধবার', period: '৬ষ্ঠ', classId: '6', 'subject': 'তথ্য ও যোগাযোগ প্রযুক্তি', 'teacherName': 'সারমিন আক্তার', startTime: '15:20', endTime: '16:10' },
    { day: 'বুধবার', period: '৬ষ্ঠ', classId: '7', 'subject': 'তথ্য ও যোগাযোগ প্রযুক্তি', 'teacherName': 'সারমিন আক্তার', startTime: '15:20', endTime: '16:10' },
    { day: 'বুধবার', period: '৬ষ্ঠ', classId: '8', 'subject': 'শারিরিক শিক্ষা', 'teacherName': 'নীলা রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'বুধবার', period: '৬ষ্ঠ', classId: '9', 'subject': 'বাংলা দ্বিতীয়', 'teacherName': 'যুধিষ্ঠির চন্দ্র রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'বুধবার', period: '৬ষ্ঠ', classId: '10', 'subject': 'ইংরেজী দ্বিতীয়', 'teacherName': 'মো: আরিফুর রহমান', startTime: '15:20', endTime: '16:10' },

    { day: 'বুধবার', period: '৭ম', classId: '6', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '16:10', endTime: '17:00' },
    { day: 'বুধবার', period: '৭ম', classId: '7', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '16:10', endTime: '17:00' },
    { day: 'বুধবার', period: '৭ম', classId: '8', subject: 'গণিত', teacherName: 'ধনঞ্জয় কুমার রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'বুধবার', period: '৭ম', classId: '9', subject: 'ইংরেজী ১ম', teacherName: 'মো: আরিফুর রহমান', startTime: '16:10', endTime: '17:00' },
    { day: 'বুধবার', period: '৭ম', classId: '10', subject: 'বাংলা ১ম', teacherName: 'মোছা: ওবায়দা আক্তার', startTime: '16:10', endTime: '17:00' },
    
    // বৃহস্পতিবার
    { day: 'বৃহস্পতিবার', period: '১ম', classId: '6', subject: 'শারিরিক শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', startTime: '10:30', endTime: '11:20' },
    { day: 'বৃহস্পতিবার', period: '১ম', classId: '7', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'আনিছুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'বৃহস্পতিবার', period: '১ম', classId: '8', subject: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName: 'আনিছুর রহমান', startTime: '10:30', endTime: '11:20' },
    { day: 'বৃহস্পতিবার', period: '১ম', classId: '9', subject: 'ইসলাম ধর্ম ও নৈত্তিক শিক্ষা', teacherName: 'মোঃ মাহাবুর রহমান', subject2: 'হিন্দু ধর্ম ও নৈত্তিক শিক্ষা', teacherName2: 'নীলা রায়', startTime: '10:30', endTime: '11:20' },
    { day: 'বৃহস্পতিবার', period: '১ম', classId: '10', 'subject': 'উচ্চতর গণিত', 'teacherName': 'ধনঞ্জয় কুমার রায়', startTime: '10:30', endTime: '11:20' },

    { day: 'বৃহস্পতিবার', period: '২য়', classId: '6', 'subject': 'ইংরেজী দ্বিতীয়', 'teacherName': 'যুধিষ্ঠির চন্দ্র রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'বৃহস্পতিবার', period: '২য়', classId: '7', 'subject': 'কৃষি শিক্ষা', 'teacherName': 'মোঃ মাহাবুর রহমান', startTime: '11:20', endTime: '12:10' },
    { day: 'বৃহস্পতিবার', period: '২য়', classId: '8', 'subject': 'ইংরেজী ১ম', 'teacherName': 'মো: আরিফুর রহমান', startTime: '11:20', endTime: '12:10' },
    { day: 'বৃহস্পতিবার', period: '২য়', classId: '9', 'subject': 'কৃষি শিক্ষা', 'teacherName': 'মোঃ মাহাবুর রহমান', subject2: 'উচ্চতর গণিত', teacherName2: 'ধনঞ্জয় কুমার রায়', startTime: '11:20', endTime: '12:10' },
    { day: 'বৃহস্পতিবার', period: '২য়', classId: '10', 'subject': 'পৌরনীতি ও নাগরিকতা', 'teacherName': 'জান্নাতুন', subject2: 'জীব বিজ্ঞান', teacherName2: 'শান্তি আরা', startTime: '11:20', endTime: '12:10' },
    
    { day: 'বৃহস্পতিবার', period: '৩য়', classId: '6', 'subject': 'বাংলাদেশ ও বিশ্ব পরিচয়', 'teacherName': 'আনিছুর রহমান', startTime: '12:10', endTime: '13:00' },
    { day: 'বৃহস্পতিবার', period: '৩য়', classId: '7', 'subject': 'বাংলাদেশ ও বিশ্ব পরিচয়', 'teacherName': 'আনিছুর রহমান', startTime: '12:10', endTime: '13:00' },
    { day: 'বৃহস্পতিবার', period: '৩য়', classId: '8', 'subject': 'ইংরেজী দ্বিতীয়', 'teacherName': 'মো: আরিফুর রহমান', startTime: '12:10', endTime: '13:00' },
    { day: 'বৃহস্পতিবার', period: '৩য়', classId: '9', 'subject': 'ইতিহাস ও বিশ্ব সভ্যতা', 'teacherName': 'জান্নাতুন', subject2: 'পদার্থ', teacherName2: 'ধনঞ্জয় কুমার রায়', startTime: '12:10', endTime: '13:00' },
    { day: 'বৃহস্পতিবার', period: '৩য়', classId: '10', 'subject': 'ভূগোল ও পরিবেশ', 'teacherName': 'সারমিন আক্তার', subject2: 'রসায়ন', teacherName2: 'ধনঞ্জয় কুমার রায়', startTime: '12:10', endTime: '13:00' },
    
    { day: 'বৃহস্পতিবার', period: '৪র্থ', classId: '6', 'subject': 'বাংলা ১ম', 'teacherName': 'মোছা: ওবায়দা আক্তার', startTime: '13:00', endTime: '13:50' },
    { day: 'বৃহস্পতিবার', period: '৪র্থ', classId: '7', 'subject': 'বাংলা দ্বিতীয়', 'teacherName': 'যুধিষ্ঠির চন্দ্র রায়', startTime: '13:00', endTime: '13:50' },
    { day: 'বৃহস্পতিবার', period: '৪র্থ', classId: '8', 'subject': 'বাংলা ১ম', 'teacherName': 'মোছা: ওবায়দা আক্তার', startTime: '13:00', endTime: '13:50' },
    { day: 'বৃহস্পতিবার', period: '৪র্থ', classId: '9', 'subject': 'ইংরেজী দ্বিতীয়', 'teacherName': 'যুধিষ্ঠির চন্দ্র রায়', startTime: '13:00', endTime: '13:50' },
    { day: 'বৃহস্পতিবার', period: '৪র্থ', classId: '10', 'subject': 'গণিত', 'teacherName': 'ধনঞ্জয় কুমার রায়', startTime: '13:00', endTime: '13:50' },
    
    { day: 'বৃহস্পতিবার', period: '৫ম', classId: '6', 'subject': 'সাধারন বিজ্ঞান', 'teacherName': 'শান্তি আরা', startTime: '14:30', endTime: '15:20' },
    { day: 'বৃহস্পতিবার', period: '৫ম', classId: '7', 'subject': 'গণিত', 'teacherName': 'ধনঞ্জয় কুমার রায়', startTime: '14:30', endTime: '15:20' },
    { day: 'বৃহস্পতিবার', period: '৫ম', classId: '8', 'subject': 'সাধারন বিজ্ঞান', 'teacherName': 'শান্তি আরা', startTime: '14:30', endTime: '15:20' },
    { day: 'বৃহস্পতিবার', period: '৫ম', classId: '9', 'subject': 'বাংলা ১ম', 'teacherName': 'মোছা: ওবায়দা আক্তার', startTime: '14:30', endTime: '15:20' },
    { day: 'বৃহস্পতিবার', period: '৫ম', classId: '10', 'subject': 'সাধারন বিজ্ঞান', 'teacherName': 'শান্তি আরা', subject2: 'বাংলাদেশ ও বিশ্ব পরিচয়', teacherName2: 'আনিছুর রহমান', startTime: '14:30', endTime: '15:20' },
    
    { day: 'বৃহস্পতিবার', period: '৬ষ্ঠ', classId: '6', 'subject': 'গণিত', 'teacherName': 'ধনঞ্জয় কুমার রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'বৃহস্পতিবার', period: '৬ষ্ঠ', classId: '7', 'subject': 'বাংলা ১ম', 'teacherName': 'মোছা: ওবায়দা আক্তার', startTime: '15:20', endTime: '16:10' },
    { day: 'বৃহস্পতিবার', period: '৬ষ্ঠ', classId: '8', 'subject': 'গণিত', 'teacherName': 'ধনঞ্জয় কুমার রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'বৃহস্পতিবার', period: '৬ষ্ঠ', classId: '9', 'subject': 'গণিত', 'teacherName': 'ধনঞ্জয় কুমার রায়', startTime: '15:20', endTime: '16:10' },
    { day: 'বৃহস্পতিবার', period: '৬ষ্ঠ', classId: '10', 'subject': 'বাংলা ১ম', 'teacherName': 'মোছা: ওবায়দা আক্তার', startTime: '15:20', endTime: '16:10' },

    { day: 'বৃহস্পতিবার', period: '৭ম', classId: '6', 'subject': 'গণিত', 'teacherName': 'ধনঞ্জয় কুমার রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'বৃহস্পতিবার', period: '৭ম', classId: '7', 'subject': 'ইংরেজী ১ম', 'teacherName': 'মো: আরিফুর রহমান', startTime: '16:10', endTime: '17:00' },
    { day: 'বৃহস্পতিবার', period: '৭ম', classId: '8', 'subject': 'বাংলা ১ম', 'teacherName': 'মোছা: ওবায়দা আক্তার', startTime: '16:10', endTime: '17:00' },
    { day: 'বৃহস্পতিবার', period: '৭ম', classId: '9', 'subject': 'গণিত', 'teacherName': 'ধনঞ্জয় কুমার রায়', startTime: '16:10', endTime: '17:00' },
    { day: 'বৃহস্পতিবার', period: '৭ম', classId: '10', 'subject': 'ইংরেজী ১ম', 'teacherName': 'মো: আরিফুর রহমান', startTime: '16:10', endTime: '17:00' },
];
