
import type { FieldValue, Timestamp } from 'firebase/firestore';

export type SchoolConfig = {
  name: string;
  established: string;
  eiin: string;
  code: string;
  addr: string;
  mobile: string;
  logo: string;
  adminUsername?: string;
  adminPassword?: string;
  adminName?: string;
  adminDesig?: string;
  adminMobile?: string;
  adminPhoto?: string;
};

export type Student = {
  id: string;
  roll: string;
  class: string;
  name_bn: string;
  name_en: string;
  f_name_bn: string;
  f_name_en: string;
  m_name_bn: string;
  m_name_en: string;
  dob: string;
  brn: string;
  mobile: string;
  s_mobile?: string;
  f_nid: string;
  m_nid: string;
  gender: 'পুরুষ' | 'মহিলা';
  religion: 'ইসলাম' | 'হিন্দু' | 'খ্রিষ্টান';
  group: 'প্রযোজ্য নয়' | 'বিজ্ঞান' | 'মানবিক';
  cur_addr: Address;
  per_addr: Address;
  photo: string;
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
};

export type Address = {
  vill: string;
  uni: string;
  post: string;
  upz: string;
  dist: string;
};

export type Staff = {
  id: string; // This is the Firestore document ID
  name: string;
  f_name_bn?: string;
  m_name_bn?: string;
  mobile?: string;
  address?: string;
  desig: string;
  edu: string;
  sub: string;
  dob: string;
  doj: string;
  photo: string;
  permissions: string[];
  isVerified: boolean;
  username?: string;
  password?: string;
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
};

export type Collection = {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  roll: string;
  date: string; // ISO string
  collectorId: string;
  collectorName: string;
  total: number;
  createdAt?: Timestamp | FieldValue;

  // Monthly Fee
  monthly_fee_month?: string;
  monthly_fee_current?: number;
  monthly_fee_due?: number;
  monthly_fee_fine?: number;
  
  // Exam Fee
  exam_fee_half_yearly?: number;
  exam_fee_annual?: number;
  exam_fee_pre_test?: number;
  exam_fee_test?: number;
  
  // Other Fees
  session_fee?: number;
  admission_fee?: number;
  scout_fee?: number;
  development_fee?: number;
  library_fee?: number;
  tiffin_fee?: number;
  others_fee?: number; // Keep for misc
};


export type Attendance = {
  id: string;
  date: string; // YYYY-MM-DD
  classId: string;
  studentStatus: { [studentId: string]: 'present' | 'absent' };
  createdAt?: Timestamp | FieldValue;
  takenById?: string;
  takenByName?: string;
};

export type AttendanceLog = {
  [key: string]: 'P' | 'A'; // key is studentId
};

export type AttendanceRecord = {
  [key: string]: AttendanceLog; // key is `YYYY-MM-DD_class`
};

export type Holiday = {
  id: string;
  date: string; // YYYY-MM-DD
  reason: string;
  createdAt?: Timestamp | FieldValue;
};

export type Mark = {
    written?: number;
    mcq?: number;
    practical?: number;
    total: number;
    grade: string;
    point: number;
}

export type Result = {
    id: string;
    studentId: string;
    classId: string;
    roll: string;
    studentName: string;
    examType: string;
    group: 'প্রযোজ্য নয়' | 'বিজ্ঞান' | 'মানবিক';
    subjects: { [key: string]: Mark };
    totalMarks?: number;
    gpa?: number;
    finalGrade?: string;
    status?: 'পাস' | 'ফেল';
    meritPosition?: number | 'N/A';
};

export interface UserSession {
    id: string; // staff document id or admin id
    name: string;
    permissions: string[];
    photo: string;
    role: 'admin' | 'teacher';
    auth_uid: string; // Firebase Auth UID
}

export type Routine = {
  id: string;
  classId: string;
  day: string;
  period: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  subject2?: string;
  teacherId2?: string;
  teacherName2?: string;
  startTime: string;
  endTime: string;
  createdAt?: Timestamp | FieldValue;
};
