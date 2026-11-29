import {book, decode, doctors, finish, patients, slots} from './clinic.mjs';
const el = id => document.getElementById(id);
const key = 'tabeeby.demo.v1';
let rows = [], ready = false;
function options(node, pairs) {
  node.replaceChildren(...pairs.map(([value, label]) => new Option(label, value)));
}
options(el('doctor'), doctors.map(d => [d.name, d.name + ' · ' + d.specialty + ' · EGP ' + d.fee]));
options(el('patient'), patients.map(p => [p,p]));
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
el('day').value = [tomorrow.getFullYear(),String(tomorrow.getMonth()+1).padStart(2,'0'),String(tomorrow.getDate()).padStart(2,'0')].join('-');

function load() {
  try { rows = decode(localStorage.getItem(key)); ready = true; el('message').textContent = ''; }
  catch { ready = false; rows = []; el('message').textContent = 'Stored appointments could not be loaded. Changes are paused.'; }
  render();
}
function change(operation, message) {
  if (!ready) return;
  try {
    const next = operation(decode(localStorage.getItem(key)));
    localStorage.setItem(key, JSON.stringify(next));
    rows = next; el('message').textContent = message; render();
  } catch (error) { el('message').textContent = error.message; }
}
function render() {
  const isDoctor = el('role').value === 'Doctor';
  const doctor = el('doctor').value, patient = el('patient').value, day = el('day').value;
  el('booking').hidden = isDoctor || !ready;
  el('patientLabel').hidden = isDoctor;
  el('retry').hidden = ready;
  const free = slots(day).filter(t => !rows.some(r => r.day === day && r.time === t && r.status !== 'Cancelled' && (r.doctor === doctor || r.patient === patient)));
  options(el('time'), free.map(t => [t,t]));
  el('book').disabled = !free.length;
  el('title').textContent = isDoctor ? 'Doctor schedule' : 'My appointments';
  const list = rows.filter(r => isDoctor ? r.doctor === doctor : r.patient === patient);
  const completed = list.filter(r => r.status === 'Completed');
  el('summary').textContent = isDoctor && ready ? 'Booked: ' + list.filter(r=>r.status==='Booked').length + ' · Completed: ' + completed.length + ' · Cancelled: ' + list.filter(r=>r.status==='Cancelled').length + ' · Completed fees: EGP ' + completed.length * doctors.find(d=>d.name===doctor).fee : '';
  const visits = el('visits'); visits.replaceChildren();
  const filtered = list.filter(r => el('filter').value === 'All' || r.status === el('filter').value).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));
  if (!filtered.length && ready) visits.textContent = 'No appointments in this view.';
  for (const r of filtered) {
    const card = document.createElement('article'), title = document.createElement('strong');
    title.textContent = [r.day, r.time, isDoctor ? r.patient : r.doctor, r.status].join(' · ');
    card.append(title, document.createElement('br'));
    if (r.note) card.append(document.createTextNode(r.note));
    if (r.status === 'Booked') {
      const note = document.createElement('input');
      note.placeholder = 'Optional demo visit note'; note.setAttribute('aria-label',note.placeholder);
      if (isDoctor) card.append(note);
      const action = document.createElement('button');
      action.textContent = isDoctor ? 'Complete visit' : 'Cancel booking';
      action.onclick = () => {
        if (!isDoctor && !confirm('Cancel this appointment?')) return;
        change(data=>finish(data,r.id,isDoctor?'Completed':'Cancelled',note.value),'Appointment updated.');
      };
      card.append(action);
    }
    visits.append(card);
  }
}
for (const id of ['role','doctor','patient','day','filter']) el(id).onchange = () => { if (ready) el('message').textContent=''; render(); };
el('book').onclick = () => change(data=>book(data,el('patient').value,el('doctor').value,el('day').value,el('time').value),'Appointment booked.');
el('retry').onclick = load;
window.addEventListener('storage', event => { if (event.key === key || event.key === null) load(); });
load();
