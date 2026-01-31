export type SchoolConfig = {
  name: string;
  eiin: string;
  code: string;
  addr: string;
  logo: string;
  otherInfo?: string;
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
  f_nid: string;
  m_nid: string;
  gender: 'পুরুষ' | 'মহিলা';
  religion: 'ইসলাম' | 'হিন্দু' | 'খ্রিষ্টান';
  group: 'প্রযোজ্য নয়' | 'বিজ্ঞান' | 'মানবিক';
  cur_addr: Address;
  per_addr: Address;
  photo: string;
  present: number;
  absent: number;
  totalPaid: number;
};

export type Address = {
  vill: string;
  uni: string;
  post: string;
  upz: string;
  dist: string;
};

export type Staff = {
  id: string;
  name: string;
  desig: string;
  edu: string;
  sub: string;
  dob: string;
  doj: string;
  photo: string;
  userId: string;
  userPass: string;
  isVerified: boolean;
  permissions: string[];
};

export type Collection = {
  txId: number;
  stdId: string;
  date: string;
  month: string;
  total: number;
  collector: string;
  details: {
    monthly: number;
    exam: number;
    admission: number;
    session: number;
    others: number;
  };
};

export type AttendanceLog = {
  [key: string]: 'P' | 'A'; // key is studentId
};

export type AttendanceRecord = {
  [key: string]: AttendanceLog; // key is `YYYY-MM-DD_class`
};
