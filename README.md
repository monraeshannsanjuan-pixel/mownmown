# Church Ministry Scheduler

A modern church ministry scheduling web application built with HTML, CSS, and JavaScript.

## Overview
This app helps church leaders manage service schedules, ministry volunteers, and event assignments.
It includes:
- Dashboard with upcoming services and volunteer statistics
- Volunteer management with availability and role tracking
- Schedule creation and assignment for worship teams, musicians, ushers, multimedia, prayer leaders, and speakers
- Calendar and table views for service schedules
- Dark mode toggle, CSV export, and printable schedules
- Local Storage persistence for saved data

## Files
- `index.html` — Main app HTML structure
- `styles.css` — Responsive styling and dark mode themes
- `script.js` — App logic for data handling, scheduling, and UI updates

## How to Use
1. Open `index.html` in your browser.
2. Use the sidebar to switch between Dashboard, Volunteers, and Schedule.
3. Add volunteers with their role, contact, and availability.
4. Create schedule assignments and choose available volunteers.
5. Use search, export, and print tools as needed.

## Features
- Add, edit, delete volunteers
- Search volunteers by name, role, or contact
- Prevent double-booking across assignments
- Suggest available volunteers automatically
- View assignments in both calendar and table layouts
- Save data automatically using Local Storage
- Dark mode and responsive design for mobile devices

## Notes
- Data persists in your browser through Local Storage.
- Refreshing the page keeps the saved volunteers and assignments.
- To reset sample data, clear your browser's local storage for this page.

## Customization
Feel free to update the sample volunteer data or add new ministry roles in `script.js`.

## Development
No build tools are required. This is a static web application, so open `index.html` directly or host it from any web server.
