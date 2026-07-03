# ZTF Transient Observatory

A robust, stateful observatory dashboard designed to monitor, filter, and analyze astronomical transient events via the ALeRCE broker API.

## Architecture
- **Frontend Engine**: React (Vite) + Tailwind CSS
- **Data Visualization**: D3.js (Equatorial Sky Map), Recharts (Light Curves & Intensity Scatter)
- **Backend Relay**: Express.js (proxies ALeRCE API requests to mitigate CORS and orchestrate payload shaping)
- **State & Persistence**: Firebase Firestore (maintains synchronized state across ephemeral instances)
- **External Integration**: Aladin Lite (embedded interactive sky survey cutouts)

## Core Capabilities
- **Telemetry Uplink**: Real-time event stream parsing and cloud synchronization.
- **Spatial Context**: Interactive equatorial sky map with crosshair targeting.
- **Deep Exploration Mode**: Detailed modal views featuring cross-matched magnitude statistics, light curves (Difference Magnitude in r/g bands), and AI probability radars (LC Classifier).
- **Data Portability**: Full JSON I/O capabilities for offline data science operations.
