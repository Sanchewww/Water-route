// ============================
// MAP INITIALIZATION
// ============================

const map = L.map('map').setView([28.6139, 77.2090], 10);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// ============================
// GLOBALS
// ============================

let reportCircles = [];
let selectedLat = null;
let selectedLon = null;
let selectedCircle = null;

// Severity colors for map dots only:
const colorMap = {
    Low: '#4285f4',
    Medium: '#fbbc04',
    High: '#f87100',
    Critical: '#d93025'
};

// ============================
// MAP CLICK TO SELECT LOCATION
// ============================

map.on('click', function (e) {
    selectedLat = e.latlng.lat;
    selectedLon = e.latlng.lng;

    if (selectedCircle) selectedCircle.remove();

    selectedCircle = L.circleMarker([selectedLat, selectedLon], {
        radius: 6,
        fillColor: '#666',
        color: '#000',
        weight: 1,
        opacity: 0.7,
        fillOpacity: 0.4
    }).addTo(map).bindTooltip("Selected location").openTooltip();

    // Reverse geocode to autofill location field
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${selectedLat}&lon=${selectedLon}`)
        .then(res => res.json())
        .then(data => {
            if (data && data.display_name) {
                document.getElementById('manual-location').value = data.display_name;
            }
        });

    fetchNearbyReports(selectedLat, selectedLon);
});

// ============================
// SEARCH HANDLER
// ============================

document.getElementById('search-btn').addEventListener('click', async function () {
    const query = document.getElementById('location-search').value.trim();
    if (!query) {
        alert("Please enter a location to search.");
        return;
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.length > 0) {
        const { lat, lon } = data[0];
        map.setView([lat, lon], 14);
        fetchNearbyReports(lat, lon);
    } else {
        alert("Location not found.");
    }
});

// ============================
// REPORT FORM SUBMISSION
// ============================

document.getElementById('report-form').addEventListener('submit', async function (event) {
    event.preventDefault();

    const severity = document.getElementById('severity').value;
    const description = document.getElementById('description').value;
    const location = document.getElementById('manual-location').value || "Unknown location";

    let lat = selectedLat;
    let lon = selectedLon;

    if (!lat || !lon) {
        try {
            const geo = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`);
            const geoData = await geo.json();
            if (geoData.length > 0) {
                lat = parseFloat(geoData[0].lat);
                lon = parseFloat(geoData[0].lon);
            } else {
                lat = 0;
                lon = 0;
            }
        } catch {
            lat = 0;
            lon = 0;
        }
    }

    const reportData = { severity, description, location, lat, lon };

    try {
        const res = await fetch('http://127.0.0.1:8000/report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reportData)
        });

        if (res.ok) {
            alert('Report submitted successfully!');
            document.getElementById('report-form').reset();
            selectedLat = null;
            selectedLon = null;
            if (selectedCircle) {
                selectedCircle.remove();
                selectedCircle = null;
            }
            fetchReports();
        } else {
            alert('Failed to submit report.');
        }
    } catch {
        alert('Error submitting report.');
    }
});

// ============================
// UTILITIES
// ============================

function clearReportCircles() {
    reportCircles.forEach(c => c.remove());
    reportCircles = [];
}

// ============================
// TIME AGO HELPER
// ============================

function timeAgo(date) {
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

// ============================
// DISPLAY FUNCTIONS
// ============================

function displayReportCircles(reports) {
    clearReportCircles();
    reports.forEach(report => {
        const circle = L.circleMarker([report.lat, report.lon], {
            radius: 6,
            fillColor: colorMap[report.severity] || colorMap['Low'],
            color: '#000',
            weight: 1,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(map)
          .bindTooltip(`<b>${report.severity}</b><br>${report.description}`, { direction: 'top' });

        reportCircles.push(circle);
    });
}

function updateRecentReportsList(reports) {
    const reportListDiv = document.getElementById('reports-list');
    reportListDiv.innerHTML = "";
    if (!reports.length) {
        reportListDiv.innerHTML = "<p>No recent reports found nearby.</p>";
        return;
    }
    reports.forEach(r => {
        const div = document.createElement('div');
        div.textContent = `${r.severity} - ${r.location}: ${r.description} (${new Date(r.timestamp).toLocaleString()})`;
        reportListDiv.appendChild(div);
    });
}

// ============================
// FETCH REPORTS
// ============================

async function fetchReports() {
    try {
        const res = await fetch('http://127.0.0.1:8000/reports');
        const reports = await res.json();
        displayReportCircles(reports);
        updateRecentReportsList(reports);
    } catch (e) {
        console.error("Error fetching reports:", e);
    }
}

async function fetchNearbyReports(lat, lon) {
    try {
        const res = await fetch(`http://127.0.0.1:8000/reports/nearby?lat=${lat}&lon=${lon}&radius_km=2`);
        const reports = await res.json();
        displayReportCircles(reports);
        updateRecentReportsList(reports);
    } catch (e) {
        console.error("Error fetching nearby reports:", e);
    }
}

// ============================
// INITIAL LOAD
// ============================

fetchReports();
