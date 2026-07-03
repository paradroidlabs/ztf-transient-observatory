# Operations TODO Log

## High Priority
- [ ] **State Memory**: Persist selected filters and view states in URL parameters or localStorage.
- [ ] **Authentication**: Enhance Firebase Auth UI (currently relying on anonymous / token fallback).
- [ ] **Pagination Engine**: Implement virtualized scrolling or pagination for celestial object cards to handle massive ingest volumes safely.

## Medium Priority
- [ ] **Data Formats**: Allow CSV / FITS file export alongside the current JSON format.
- [ ] **Multi-Band Toggles**: Allow dynamic toggling of specific photometric bands on the light curve chart.
- [ ] **Accessibility**: Enforce color-blind safe palettes for the D3/Recharts visual layers.

## Completed
- [x] Initial full-stack scaffold and backend API proxy integration.
- [x] Firebase Firestore telemetry uplink (Cloud Sync).
- [x] Interactive D3 sky map and Recharts luminosity scatter plot.
- [x] Drill-down Object Explorer Modal with Aladin Lite interactive cutout.
- [x] Establishing operations documentation and workspace metadata.
