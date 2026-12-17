export const ORG_TYPE_FILTER_OPTIONS = [
  { value: 'All', label: 'All Organization Types' },
  { value: 'NGO', label: 'NGO' },
  { value: 'Orphanage', label: 'Orphanage' },
  { value: 'Old-Age Home', label: 'Old-Age Home' },
  { value: 'Community Food Centre', label: 'Community Food Centre' },
  { value: 'Other', label: 'Other' },
]

export const ORG_STATUS_FILTER_OPTIONS = [
  { value: 'All', label: 'All Account Statuses' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Pending Review', label: 'Pending Review' },
  { value: 'Suspended', label: 'Suspended' },
  { value: 'Rejected', label: 'Rejected' },
]

export const ORG_VERIFICATION_FILTER_OPTIONS = [
  { value: 'All', label: 'All Email Verification' },
  { value: 'Verified', label: 'Email Verified' },
  { value: 'Pending', label: 'Email Pending' },
]

/**
 * Sample organization records for Admin Organization Management UI preview.
 * Note: Email verification and organization approval are intentionally independent.
 */
export const DEMO_ADMIN_ORGANIZATIONS = [
  {
    id: 'org-demo-201',
    organizationName: 'Asha Kiran Children’s Home (Demo)',
    organizationType: 'Orphanage',
    contactPerson: 'Meera Nair (Demo)',
    email: 'asha.kiran@foodcircle.example',
    phone: '+91 98111 20202 (Demo)',
    location: 'Ulsoor, Bengaluru',
    address: '18 Cambridge Road, Ulsoor, Bengaluru 560008 (Demo Address)',
    description:
      'Residential care home providing daily nutritious meals and educational support for school-age children.',
    beneficiaryCapacity: '45 children daily',
    registrationDate: '2026-12-11',
    emailVerified: true,
    accountStatus: 'Pending Review',
  },
  {
    id: 'org-demo-202',
    organizationName: 'Seva Sadan Old-Age Home (Demo)',
    organizationType: 'Old-Age Home',
    contactPerson: 'Suresh Hegde (Demo)',
    email: 'sevasadan@foodcircle.example',
    phone: '+91 98333 40404 (Demo)',
    location: 'Jayanagar, Bengaluru',
    address: '4th Block, Jayanagar, Bengaluru 560011 (Demo Address)',
    description:
      'Senior living care facility preparing soft, low-spice vegetarian meals for elderly residents.',
    beneficiaryCapacity: '60 senior residents',
    registrationDate: '2026-12-05',
    emailVerified: true,
    accountStatus: 'Approved',
  },
  {
    id: 'org-demo-203',
    organizationName: 'Hope Kitchen NGO (Demo)',
    organizationType: 'NGO',
    contactPerson: 'Priya Deshmukh (Demo)',
    email: 'hopekitchen@foodcircle.example',
    phone: '+91 98777 80808 (Demo)',
    location: 'BTM Layout, Bengaluru',
    address: '2nd Stage, BTM Layout, Bengaluru 560076 (Demo Address)',
    description:
      'Volunteer-run charitable trust redistributing surplus cooked food to daily-wage families.',
    beneficiaryCapacity: '120 community members',
    registrationDate: '2026-11-19',
    emailVerified: true,
    accountStatus: 'Approved',
  },
  {
    id: 'org-demo-204',
    organizationName: 'Karuna Community Food Centre (Demo)',
    organizationType: 'Community Food Centre',
    contactPerson: 'Farhan Siddiqui (Demo)',
    email: 'karuna.centre@foodcircle.example',
    phone: '+91 98555 60606 (Demo)',
    location: 'Shivajinagar, Bengaluru',
    address: 'Queens Road Cross, Shivajinagar, Bengaluru 560051 (Demo Address)',
    description:
      'Neighborhood community kitchen serving evening meals and packaged dry rations.',
    beneficiaryCapacity: '90 beneficiaries daily',
    registrationDate: '2026-12-08',
    emailVerified: false,
    accountStatus: 'Pending Review',
  },
  {
    id: 'org-demo-205',
    organizationName: 'Annadaan Community Food Centre (Demo)',
    organizationType: 'Community Food Centre',
    contactPerson: 'Nandini Iyer (Demo)',
    email: 'annadaan.centre@foodcircle.example',
    phone: '+91 98999 01010 (Demo)',
    location: 'Yelahanka, Bengaluru',
    address: 'New Town Sector A, Yelahanka, Bengaluru 560064 (Demo Address)',
    description:
      'Local food distribution hub currently paused pending updated pickup schedule confirmation.',
    beneficiaryCapacity: '75 meals per service',
    registrationDate: '2026-11-08',
    emailVerified: true,
    accountStatus: 'Suspended',
  },
  {
    id: 'org-demo-206',
    organizationName: 'Sunrise Youth Hostel Welfare Wing (Demo)',
    organizationType: 'Other',
    contactPerson: 'Deepak Verma (Demo)',
    email: 'sunrise.welfare@foodcircle.example',
    phone: '+91 98200 11223 (Demo)',
    location: 'Koramangala, Bengaluru',
    address: '6th Block, Koramangala, Bengaluru 560095 (Demo Address)',
    description:
      'Student-led community outreach chapter coordinating weekend meal distributions.',
    beneficiaryCapacity: '35 participants',
    registrationDate: '2026-12-04',
    emailVerified: true,
    accountStatus: 'Pending Review',
  },
  {
    id: 'org-demo-207',
    organizationName: 'Sneha Sadan Orphanage Trust (Demo)',
    organizationType: 'Orphanage',
    contactPerson: 'Lakshmi Menon (Demo)',
    email: 'snehasadan@foodcircle.example',
    phone: '+91 98412 55667 (Demo)',
    location: 'Malleswaram, Bengaluru',
    address: '8th Cross, Malleswaram, Bengaluru 560003 (Demo Address)',
    description:
      'Care home supporting children with balanced breakfast, lunch, and fruit snacks.',
    beneficiaryCapacity: '55 children',
    registrationDate: '2026-11-15',
    emailVerified: true,
    accountStatus: 'Approved',
  },
  {
    id: 'org-demo-208',
    organizationName: 'Metro Relief Volunteers (Demo)',
    organizationType: 'NGO',
    contactPerson: 'Karan Kapoor (Demo)',
    email: 'metrorelief@foodcircle.example',
    phone: '+91 98611 77889 (Demo)',
    location: 'Whitefield, Bengaluru',
    address: 'ITPL Main Road, Whitefield, Bengaluru 560066 (Demo Address)',
    description:
      'Application missing verified storage facilities for perishable cooked meals.',
    beneficiaryCapacity: '40 beneficiaries',
    registrationDate: '2026-11-26',
    emailVerified: false,
    accountStatus: 'Rejected',
  },
]
