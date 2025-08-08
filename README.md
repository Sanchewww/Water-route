# WaterRoute - Waterlogging Alert Map

WaterRoute is a web application designed to help users report and monitor waterlogging incidents in real time on an interactive map. It features location search, direct map interaction, and a recent reports section to keep communities informed and aware of flooding situations.

***

## Features

- **Interactive Map**: Displays waterlogging incidents as colored dots based on severity.
- **Location Search**: Search locations to find waterlogging data nearby.
- **Click-to-Select Location**: Click on the map to select a location easily for reporting.
- **Report Waterlogging**: Submit reports specifying severity, description, and location.
- **Recent Reports List**: View recent waterlogging reports in a simple, scrollable list.
- **Severity Color Coding**: Visual cues on the map through color-coded markers indicating severity levels (Low, Medium, High, Critical).
- **Responsive Design**: Basic responsive layout for usability across devices.
- **Backend API**: Provides data endpoints for fetching, posting, and querying nearby reports.

***

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript, Leaflet.js for maps.
- **Backend**: Python (FastAPI), SQLAlchemy ORM managing SQLite database.
- **Hosting**: Recommended deployment on platforms like Render for backend and any static hosting (GitHub Pages, Netlify, Vercel) for frontend.

***

## Files Overview

- `index.html` — Main static HTML page containing UI structure.
- `styles.css` — Stylesheet with basic UI styling, focusing on clean and simple layout.
- `main.js` — Frontend JavaScript handling map initialization, user interactions, API calls, and UI updates.
- `main.py` — FastAPI backend code exposing RESTful endpoints to manage waterlogging reports.
- `database.py` — SQLAlchemy setup defining database models and SQLite engine.
- `requirements.txt` — List of Python dependencies needed to run the backend.
  
***

## Setup Instructions

### Prerequisites

- Python 3.x
- Node.js and npm (optional, if extending frontend)
- Git
- An account on hosting platforms for deployment (Render for backend recommended)

### Running Locally

1. **Clone the repository**

   ```bash
   git clone 
   cd 
   ```

2. **Set up Python environment**

   ```bash
   python -m venv venv
   source venv/bin/activate      # Use `venv\Scripts\activate` on Windows
   pip install -r requirements.txt
   ```

3. **Run the backend**

   Inside your project folder:

   ```bash
   uvicorn main:app --reload
   ```

   Backend will be available on `http://127.0.0.1:8000`

4. **Open frontend**

   Open `index.html` in your browser directly or use a simple static server like:

   ```bash
   python -m http.server 8001
   ```

   Access `http://localhost:8001` in your browser.

***

## Deployment Overview

### Backend (API)

- Deploy on Render, Heroku, or other cloud providers.
- Upload your backend code to GitHub.
- Connect Render Web Service to your repo.
- Use build command `pip install -r requirements.txt`
- Use start command, e.g., `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Enable CORS for cross-origin requests from your frontend domain.

### Frontend (Static files)

- Host on GitHub Pages, Netlify, or Vercel by uploading `index.html`, `styles.css`, and `main.js`.
- Update API URLs in `main.js` to point to your deployed backend endpoint.

***

## API Endpoints

- `GET /reports` — List recent reports (max 20)
- `GET /reports/nearby?lat=&lon=&radius_km=` — List reports near location
- `POST /report` — Submit a new waterlogging report

