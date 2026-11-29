# Tabeeby

Tabeeby is a mobile clinic app our team built around a shared appointment schedule. Doctors and patients use separate interfaces, while Cloud Firestore keeps appointment updates in sync across the two views. The patient experience also includes medication reminders.

## My contribution · Omar Khalifa

We split development into two groups: one focused on doctors and the other on patients. I worked in the doctor group, where I built parts of the Flutter frontend in Dart and contributed to the backend that supported the doctor interface. We designed the doctor and patient interfaces together, so my design work covered both sides of the app.

## Original mobile application

- **Role-based sign-in.** The user's role determines whether they enter the doctor or patient interface.
- **Appointments.** Both roles work with appointment information. The goal of real-time synchronization is for a change to appear in the other person's view.
- **Medication reminders.** The patient interface brings reminders together with appointment information.

## Technology

Flutter and Dart for the mobile interface, with Firebase and Cloud Firestore for backend services and synchronized data.

## Working source · appointment demo

The [browser demo](demo/) is a new, standalone implementation of the appointment workflow using fictional patients and doctors. The role selector lets a reviewer try both sides on one device. The original Flutter app used Firebase; this demo uses JavaScript and browser local storage, so it runs without a Firebase account.

- **Doctor schedule:** Choose a doctor, filter visits by status, complete a visit and optionally record a fictional note. The summary counts booked, completed and cancelled visits and totals fees for completed visits.
- **Patient booking:** Browse doctors by name, specialty and fee. Pick a future half-hour slot from 09:00 through 16:30 in local time. A booking requires both the doctor and patient to be available.
- **Appointment history:** Patients can review visits across doctors and confirm a cancellation. Cancelling frees the slot. Completed and cancelled records remain in the history.
- **Local storage:** The demo saves each change before updating the displayed schedule. If stored records cannot be read, it pauses changes and offers a retry. Use fictional information only.

### Try one appointment from both sides

From the repository root, run `python -m http.server 8000` and open `http://localhost:8000/demo/`. Select **Patient**, choose a date and time, and book a visit. Switch to **Doctor** with the same doctor selected. Complete the visit and refresh the page to see its status and fee reflected in the schedule.

[Booking logic](demo/clinic.mjs) · [Interface and storage](demo/ui.mjs) · [Automated tests](tests/clinic.test.mjs)

With Node.js 22 or later, run `node --test tests/clinic.test.mjs` to check slot boundaries, overlapping bookings, cancellation, completion and stored data validation. The original mobile source is unavailable.
