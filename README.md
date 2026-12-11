# StayEase – Hotel Management Admin System

A responsive front-end hotel administration prototype built with HTML, CSS, Bootstrap and JavaScript.

## Demo login
- Username: `admin`
- Password: `12345`

## Main functions
- Dashboard with live summary cards, recent reservations, a monthly paid-revenue chart and a room-status chart. Dashboard figures are calculated from the same browser records used by the management pages.
- Room Availability Calendar: select a month or date to see occupied, available, cleaning and maintenance rooms. Occupancy is calculated from reservation check-in/check-out dates; the check-out date is available for a new stay.
- Reservations: create, view, edit and delete bookings. Room type and check-in/check-out dates calculate the room charge automatically using the nightly rate (Superior Queen RM260, Superior Twin RM280, Deluxe King RM350, Executive Suite RM600).
- Rooms: 120 generated room records, including 78 occupied, 32 available and 10 under maintenance; add, edit and delete rooms.
- Guests: 186 unique sample guest profiles with Malay names and name-based email addresses; add, edit, search and delete guests.
- Housekeeping: 24 initial tasks; assign, edit and delete tasks.
- Payments: add, edit and delete payment records.
- Consistent footer on the admin pages and login page.
- Contact system support opens the default email application using a `mailto:` link. Replace `support@stayease.com` in `script.js` with the actual support mailbox before submission/deployment.

## Data storage and limitations
This is a client-side prototype. Records are saved in versioned browser `localStorage`, not in a shared database. The seeded demo data starts with 186 unique guest profiles, 120 rooms (78 occupied), 78 active check-in reservations, 24 housekeeping tasks and 12 payment records. Search fields and status filters operate on the displayed table records. Data is specific to the browser/device and can be cleared by the user. The guest names and room/task records are fictional demonstration data, not real customer records. A production system needs a backend, database, authentication, validation and real payment integration.


### Revenue chart calculation
The 2026 revenue overview is a demonstration estimate based on the hotel's room inventory, average nightly room rate and monthly occupancy assumptions. January–November use varied occupancy percentages; December uses the live room occupancy derived from active reservations. The dashboard's current-month revenue card uses the same calculation. These figures are estimates, not actual accounting/payment totals.


### Dynamic calendar dates and occupancy
The calendar defaults to the computer's local current date and month. The original 78 demonstration reservations are seeded with staggered check-in dates during the current month and staggered check-out dates later in the month, so the daily occupancy view shows a realistic changing pattern rather than zero for every date. The original fixed 8 December 2026 demo bookings are migrated once; manually created or edited bookings are not changed.
