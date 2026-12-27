/**
 * Shared dropdown constants for ScholarNest
 */

export const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'];

export const STREAMS = [
  { value: 'STEM', label: 'STEM (Engineering, CS, Science, Math)' },
  { value: 'Medical', label: 'Medical & Health Sciences' },
  { value: 'Commerce', label: 'Commerce & Finance' },
  { value: 'Arts', label: 'Arts & Humanities' },
  { value: 'Law', label: 'Law & Legal Studies' },
  { value: 'Management', label: 'Management & Business' },
  { value: 'Other', label: 'Other' }
];

export const EDUCATION_LEVELS = [
  { value: '10th', label: 'Class 10th' },
  { value: '12th', label: 'Class 12th / Higher Secondary' },
  { value: 'bachelors', label: "Undergraduate / Bachelor's" },
  { value: 'masters', label: "Postgraduate / Master's" },
  { value: 'phd', label: 'Ph.D. / Doctoral' },
  { value: 'postdoc', label: 'Postdoctoral' }
];

export const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' }
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

export const UNION_TERRITORIES = [
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry'
];

export const ALL_INDIAN_STATES_AND_UTS = [...INDIAN_STATES, ...UNION_TERRITORIES].sort((a, b) =>
  a.localeCompare(b)
);

export default ALL_INDIAN_STATES_AND_UTS;
