import type { FieldValue, Timestamp } from 'firebase/firestore';

export type SchoolConfig = {
  name: string;
  established: string;
  eiin: string;
  code: string;
  addr: string;
  mobile: string;
  logo: string;
};

export type SystemConfig = {
  id: string;
  isLocked: boolean;
  adminId: string;
  adminPass: string;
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
  userId: string; // The user ID for login
  password: string; // The password for login (insecurely stored)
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
  isVerified?: boolean; // Added for verification status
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
  monthly_fee_month: string;
  monthly_fee: number;
  exam_fee_type: string;
  exam_fee: number;
  admission_fee: number;
  session_charge: number;
  others_fee: number;
  createdAt?: Timestamp | FieldValue;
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

export type Session = {
  id: string; // doc id, same as userId
  userId: string;
  userName: string;
  userPhoto: string;
  loginTime: Timestamp | FieldValue;
  lastSeen: Timestamp | FieldValue;
};

export interface UserSession {
    id: string; // staff document id or admin id
    name: string;
    permissions: string[];
    photo: string;
    role: 'admin' | 'teacher';
    auth_uid: string; // Firebase Auth UID
}

export type UserMapping = {
    staffId?: string;
    role?: 'admin';
};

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
