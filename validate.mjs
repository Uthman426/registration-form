const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara','FCT'];
const ALIASES = { abuja: 'FCT', 'federal capital territory': 'FCT', nassarawa: 'Nasarawa' };
const EDUCATION = ['secondary', 'ond-nce', 'hnd-bachelors', 'postgraduate', 'other'];
const GENDERS = ['female', 'male', 'prefer-not-to-say'];

export function validate(input = {}, today = new Date()) {
  const errors = {}, values = {};
  const text = (k) => (typeof input?.[k] === 'string' ? input[k].normalize('NFC').trim() : '');

  for (const [k, label, required] of [['firstName', 'First name', true], ['middleName', 'Middle name', false], ['surname', 'Surname', false]]) {
    const v = text(k).replace(/\s+/g, ' ');
    if (!v) { if (required) errors[k] = `${label} is required.`; }
    else if ([...v].length > 100) errors[k] = `${label} must be 100 characters or fewer.`;
    else if (!/^\p{L}[\p{L}\p{M} .'’ʼ-]*$/u.test(v)) errors[k] = `${label} must start with a letter and use only letters, spaces, hyphens, apostrophes and full stops.`;
    else values[k] = v;
  }

  const email = text('email');
  if (!email) errors.email = 'Email is required.';
  else if (email.length > 254 || !/^[^\s@]{1,64}@([\p{L}\p{N}]([\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+\p{L}{2,}$/u.test(email) || /^\.|\.@|\.\./.test(email))
    errors.email = 'Enter an email address like name@example.com.';
  else values.email = email;

  let phone = text('phone').replace(/[\s().-]/g, '').replace(/^00/, '+');
  phone = phone.replace(/^(?:\+?2340?|0)(?=[789]\d{9}$)/, '+234');
  if (!phone) errors.phone = 'Phone number is required.';
  else if (!(/^\+234[789]\d{9}$/.test(phone) || /^\+(?!234)[1-9]\d{7,14}$/.test(phone)))
    errors.phone = 'Enter a mobile number like 0803 123 4567 or +234 803 123 4567. For a foreign number, start with + and the country code.';
  else values.phone = phone;

  const dob = text('dateOfBirth');
  const date = new Date(`${dob}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dob)
    errors.dateOfBirth = 'Enter a real date of birth as YYYY-MM-DD.';
  else {
    const now = new Date(today.getTime() + 3600000).toISOString().slice(0, 10); // Nigeria is UTC+1
    const age = now.slice(0, 4) - dob.slice(0, 4) - (now.slice(5) < dob.slice(5) ? 1 : 0);
    if (age < 18 || age > 35) errors.dateOfBirth = 'Applicants must be 18 to 35 years old.';
    else values.dateOfBirth = dob;
  }

  const s = text('state').toLowerCase().replace(/[\s-]+/g, ' ').replace(/ state$/, '');
  const state = Object.hasOwn(ALIASES, s) ? ALIASES[s] : STATES.find((x) => x.toLowerCase() === s);
  if (!state) errors.state = 'Choose one of the 36 states or the FCT.';
  else values.state = state;

  if (!EDUCATION.includes(text('education'))) errors.education = 'Choose your highest level of education.';
  else values.education = text('education');

  const gender = text('gender');
  if (gender && !GENDERS.includes(gender)) errors.gender = 'Choose a listed option or leave this blank.';
  else if (gender) values.gender = gender;

  const why = text('motivation').replace(/\r\n/g, '\n');
  const n = [...why].length;
  if (n < 50 || n > 1000) errors.motivation = `Tell us why you are applying in 50 to 1000 characters (currently ${n}).`;
  else values.motivation = why;

  if (input?.consent !== true) errors.consent = 'You must agree to the data use statement to apply.';
  else values.consent = true;

  return { ok: Object.keys(errors).length === 0, errors, values };
}
