export const doctors = [
  {name: 'Dr. Nora', specialty: 'Family medicine', fee: 350},
  {name: 'Dr. Sami', specialty: 'Dermatology', fee: 450}
];
export const patients = ['Demo patient A', 'Demo patient B'];
export const statuses = ['Booked', 'Completed', 'Cancelled'];

export function slots(day, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return [];
  const times = [];
  for (let hour = 9; hour < 17; hour++) {
    for (const minute of ['00', '30']) {
      const time = String(hour).padStart(2, '0') + ':' + minute;
      const date = new Date(day + 'T' + time);
      if (date > now && date.getDate() === Number(day.slice(-2))) times.push(time);
    }
  }
  return times;
}

export function book(rows, patient, doctor, day, time, now = new Date()) {
  if (!patients.includes(patient) || !doctors.some(d => d.name === doctor)) throw Error('Choose a demo patient and doctor.');
  if (!slots(day, now).includes(time)) throw Error('Choose a future half-hour slot during clinic hours.');
  const conflict = rows.some(r => r.day === day && r.time === time && r.status !== 'Cancelled' && (r.patient === patient || r.doctor === doctor));
  if (conflict) throw Error('The doctor or patient already has a visit at this time.');
  return [...rows, {id: crypto.randomUUID(), patient, doctor, day, time, status: 'Booked', note: ''}];
}

export function finish(rows, id, status, note = '') {
  const row = rows.find(r => r.id === id);
  if (!row || row.status !== 'Booked' || !['Completed', 'Cancelled'].includes(status)) throw Error('Only booked visits can be completed or cancelled.');
  return rows.map(r => r.id === id ? {...r, status, note: status === 'Completed' ? note.trim() : ''} : r);
}

export function decode(raw) {
  if (raw === null) return [];
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows) || rows.some(r => !r || typeof r.id !== 'string' || !patients.includes(r.patient) || !doctors.some(d => d.name === r.doctor) || !statuses.includes(r.status) || typeof r.note !== 'string' || !slots(r.day, new Date(0)).includes(r.time)) || new Set(rows.map(r => r.id)).size !== rows.length)
    throw Error('Stored appointments could not be read.');
  return rows;
}
