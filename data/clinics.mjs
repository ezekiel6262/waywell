// Rules copied from clinics' own public websites. "quote" is the page's exact wording; scripts/seed.mjs refuses a quote it can't find there.
const ucsd = "https://familymedicine.ucsd.edu/education-training/freeclinic/becoming-patient/index.html";
const dallas = "https://www.dallascounty.org/departments/dchhs/clinical-services/immunization-clinics.php";
const r = (kind, text, quote) => ({ kind, text, quote });
const ucsdRules = (time, quote) => [
  r("time", time, quote),
  r("time", "Closed until 3 January 2027, on federal holidays and in Thanksgiving week.", "Our clinics are closed on federal holidays, Thanksgiving week and December holiday season (12/17/26 through 1/3/2027)"),
  r("limit", "Allow 3 to 4 hours and be ready to stay for the whole visit.", "A typical visit lasts 3-4 hours and you must be willing to stay for the duration of the visit."),
  r("limit", "For people with no insurance and a low income.", "cares for low-income, uninsured individuals in San Diego who do not qualify for insurance"),
  r("limit", "They can't promise to take new patients. You are screened when you arrive.", "we cannot guarantee the ability to take on new patients"),
  r("limit", "They don't provide pregnancy care, dialysis or cancer treatment.", "does not have the ability to provide some services such as dialysis, cancer treatment, prescriptions for controlled substances, disability evaluations, pregnancy care etc."),
];
const dallasRules = (...time) => [
  r("bring", "The child's shot record, printed and easy to read.", "Please bring a legible hard copy of shot record."),
  ...time,
  r("cost", "$10 for the first visit and $5 for later visits.", "Cost: $10 first visit, $5 subsequent visits"),
  r("limit", "For children aged 18 and younger.", "We serve children 18 years and younger."),
];
const dallasWalkIn = r("limit", "It's best to book. Walk-ins are taken until the clinic is full.", "Walk-ins are welcome and given appointments until capacity is reached.");
const US = "United States";

const clinics = [
  { name: "UCSD Student-Run Free Clinic, Downtown", town: "San Diego, California", country: US, address: "First Lutheran Church, 1420 Third Avenue, San Diego, CA 92101", type: "any", url: ucsd,
    rules: ucsdRules("Mondays. Arrive at the start, 5:30 pm.", "Monday evenings at 5:30 pm at 1420 Third Avenue at First Lutheran Church") },
  { name: "UCSD Student-Run Free Clinic, Normal Heights", town: "San Diego, California", country: US, address: "Christ Ministry Center, 3295 Meade Avenue, San Diego, CA 92116", type: "any", url: ucsd,
    rules: ucsdRules("Tuesdays. Arrive at the start, 1 pm.", "Tuesday afternoons at 1pm at 3295 Meade Avenue at Christ Ministry Center") },
  { name: "UCSD Student-Run Free Clinic, Pacific Beach", town: "San Diego, California", country: US, address: "Pacific Beach United Methodist Church, 1561 Thomas Avenue, San Diego, CA 92109", type: "any", url: ucsd,
    rules: ucsdRules("Wednesdays. Arrive at the start, 5:30 pm.", "Wednesday evenings at 5:30pm at 1561 Thomas Avenue at Pacific Beach United Methodist Church") },
  { name: "Dallas County Stemmons Immunization Clinic", town: "Dallas, Texas", country: US, address: "2377 N. Stemmons Freeway, 1st Floor, Dallas, TX 75207", type: "vaccine", url: dallas,
    rules: [...dallasRules(r("time", "Monday, Tuesday, Thursday and Friday, 8 am to 3:30 pm.", "Monday, Tuesday, Thursday and Friday: 8 a.m. – 3:30 p.m."), r("time", "Wednesday, 8 am to 6 pm.", "Wednesday: 8 a.m. – 6 p.m.")), dallasWalkIn] },
  { name: "Garland Branch Immunization Clinic", town: "Garland, Texas", country: US, address: "206 Carver Street, Garland, TX 75040", type: "vaccine", url: dallas,
    rules: [...dallasRules(r("time", "Monday to Friday, 8 am to 4:30 pm.", "Monday - Friday: 8:00 a.m. – 4:30 p.m.")), dallasWalkIn] },
  { name: "Grand Prairie Branch Immunization Clinic", town: "Grand Prairie, Texas", country: US, address: "1413 Densman Street, Grand Prairie, TX 75051", type: "vaccine", url: dallas,
    rules: dallasRules(r("time", "Appointment only. Call (972) 692-2780 before you go.", "(972) 692-2780 By appointment only."), r("time", "Wednesday and Thursday, 8:30 am to 3 pm.", "Wednesday and Thursday: 8:30 a.m. to 3 p.m.")) },
  { name: "Rhode Island Free Clinic", town: "Providence, Rhode Island", country: US, address: "655 Broad Street, Providence, RI 02907", type: "any", url: "https://rifreeclinic.org/patients/become-a-patient/",
    rules: [
      r("bring", "Picture ID that is still valid.", "Current official Picture ID"),
      r("bring", "Mail or a utility bill with your name and Rhode Island address.", "Utility bill with your name on it or other acceptable document/piece of mail with your current Rhode Island address."),
      r("bring", "If you work: your latest tax return, last 2 pay stubs or a statement of income.", "If employed: Your most recent tax return, or last 2 pay stubs, or statement of income."),
      r("bring", "If you don't work: Temporary Disability Insurance (TDI) papers or a letter of support.", "If unemployed: Temporary Disability Insurance (TDI) or a letter of support."),
      r("limit", "No walk-ins. Call (401) 274-6347 ext. 311 first.", "We do not accept walk-in appointments. Call (401)-274-6347 ext. 311 to schedule with us."),
      r("limit", "New patients join a waiting list and apply online.", "We are currently operating off of a waitlist."),
      r("limit", "For Rhode Island adults with no health insurance and a low income.", "Have no health insurance"),
      r("cost", "Free.", "Patients will never be charged or billed for their care") ] },
  { name: "Health Care for the Homeless", town: "Baltimore, Maryland", country: US, address: "421 Fallsway, Baltimore, MD", type: "any", url: "https://www.hchmd.org/1st-visit-what-bring",
    rules: [
      r("time", "Come at least 30 minutes before your appointment.", "Please arrive at least 30 minutes before your appointment to allow time for registration and paperwork."),
      r("bring", "ID, if you have it.", "An ID (driver’s license, state ID card, etc.)"),
      r("bring", "Social Security card and insurance card, if you have them.", "Social Security card (with Social Security number)"),
      r("bring", "Recent pay stubs, if you work.", "Recent paystub(s) if you are employed"),
      r("bring", "For a child: shot record, and the names and doses of any medicines.", "A shot (immunization) record"),
      r("limit", "Lost your ID or have no insurance? They can help you get both if you qualify.", "If you qualify for our services and have lost your identification or are not insured, we can help you get an ID and insurance.") ] },
  { name: "Holmes County Health Department", town: "Bonifay, Florida", country: US, address: "603 Scenic Hill Circle, Bonifay, FL 32425", type: "any", url: "https://holmes.floridahealth.gov/programs-and-services/clinical-and-nutrition-services/eligibility-requirements/",
    rules: [
      r("bring", "First visit: photo ID for adults, birth certificate for children.", "New patients will need to bring identification (i.e., adult’s photo id, children a birth certificate) to their first visit."),
      r("bring", "First visit: proof of income for everyone in your home.", "Bring all proofs of income for household to your first appointment"),
      r("bring", "Your insurance card, every visit.", "Your medical insurance card needs to be brought with you to each visit."),
      r("time", "Come 10 to 15 minutes early. If you're more than 10 minutes late, you must rebook.", "Patients over 10 minutes late will need to reschedule their appointment and will count as a no-show."),
      r("cost", "Most fees depend on your income. You pay on the day.", "Fees for services are due at the time services are rendered."),
      r("limit", "Without an appointment, a nurse checks you first. Booked patients go ahead of you.", "Patients with appointments will be given priority for services.") ] },
  { name: "Rutgers H.O.P.E. Clinic", town: "Plainfield, New Jersey", country: US, address: "1314 Park Ave, Unit 3, Plainfield, NJ 07060", type: "any", url: "https://shp.rutgers.edu/hope-clinic/patient-information-services/",
    rules: [
      r("time", "Call 732-209-5638 from 9 am on Monday or Wednesday for a visit that same day.", "Please call the office at 732-209-5638 on Monday or Wednesday beginning at 9:00 A.M. to request an appointment on the same day."),
      r("bring", "Your medicines, every visit.", "Please bring your medications to every visit."),
      r("cost", "Free.", "Our services are free and intended for those without health insurance."),
      r("limit", "No walk-ins.", "we are unable to accommodate walk in appointments"),
      r("limit", "For adults aged 18 and over with no health insurance.", "FREE primary care to uninsured adults aged 18 and over"),
      r("limit", "You don't need to prove where you live.", "Documentation of residency is not required.") ] },
  { name: "Montgomery County Mobile Health Clinic", town: "Montgomery County, Maryland", country: US, address: "Moves between sites. Check the county's calendar.", type: "any", url: "https://www.montgomerycountymd.gov/department-health-human-services/about-us/public-health-services-phs/mobile-health-clinic/mobile-health-clinic-faqs",
    rules: [
      r("bring", "Photo ID and proof that you live in Montgomery County, such as a lease or recent utility bill.", "Please bring a photo identification, proof of residence in Montgomery County"),
      r("bring", "For a child: proof of identity, such as a birth certificate or passport.", "Verification of a minor's identity must be obtained at the initial visit."),
      r("time", "Check the calendar on the day. Dates and places can change.", "We recommend checking the schedule before traveling to a clinic location."),
      r("limit", "No appointment needed. People are seen in the order they arrive.", "Patients are seen in the order they arrive, based on service availability and clinical capacity."),
      r("limit", "Homeless? A letter from your shelter can prove where you live.", "Homeless customers may provide letter from the shelter to confirm residence") ] },
  { name: "FOCOS Orthopaedic Hospital", town: "Accra", country: "Ghana", address: "8 Teshie Street, Pantang, Accra", type: "specialist", url: "https://focoshospital.org/faqs",
    rules: [
      r("bring", "A valid ID, old medical records, scans, test results and the medicines you take.", "A valid ID, earlier medical records, X-rays or scans, test results and the medicines you are taking."),
      r("bring", "Some specialists need a referral letter. Ask first on 059 692 0909.", "Some specialists can be seen without one. Others ask for a referral letter"),
      r("cost", "Pay by cash, mobile money or card.", "Cash, mobile money, or debit and credit card."),
      r("limit", "First visit? Tell the front desk at the OPD block.", "Tell the front desk at the OPD block that it is your first visit."),
      r("limit", "Without an appointment, they will book one for you.", "If you have no appointment, we will make one for you.") ] },
];
export default clinics;
