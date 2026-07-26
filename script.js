// Initialize Lucide Icons
lucide.createIcons();

// --- Auth State ---
let isLoggedIn = false;
const validUsers = {
    "narendar": "narendar123",
    "manisha": "manisha26"
};

// --- Navigation ---
function navigateTo(sectionId) {
    // Hide all sections
    document.querySelectorAll('.view-section').forEach(s => s.style.display = 'none');
    // Show target section
    document.getElementById(sectionId).style.display = 'block';
    
    // Update active link
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    const link = document.querySelector(`.nav-links a[onclick*="${sectionId}"]`);
    if (link) link.classList.add('active');

    // Section specific init
    if (sectionId === 'public-map') initMap('map-container');
    if (sectionId === 'dashboard') initCharts();
}

// --- Auth ---
function showLogin() {
    document.getElementById('login-modal').style.display = 'flex';
}

function hideLogin() {
    document.getElementById('login-modal').style.display = 'none';
    document.getElementById('login-error').style.display = 'none';
}

function login() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (validUsers[user] === pass) {
        isLoggedIn = true;
        document.body.classList.remove('logged-out');
        document.body.classList.add('logged-in');
        document.getElementById('login-btn').style.display = 'none';
        document.getElementById('admin-links').style.display = 'flex';
        hideLogin();
        navigateTo('dashboard');
    } else {
        document.getElementById('login-error').style.display = 'block';
    }
}

function logout() {
    isLoggedIn = false;
    document.body.classList.add('logged-out');
    document.body.classList.remove('logged-in');
    document.getElementById('login-btn').style.display = 'block';
    document.getElementById('admin-links').style.display = 'none';
    navigateTo('home');
}

// --- Maps ---
let mapInstance = null;
function initMap(containerId) {
    if (mapInstance) return;

    // Center on Hyderabad, India
    const hyderabadCoords = [17.3850, 78.4867];
    mapInstance = L.map(containerId).setView(hyderabadCoords, 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance);

    // Add Safety Zones for Hyderabad
    const zones = [
        { lat: 17.3616, lng: 78.4747, type: 'danger', label: 'CRITICAL DANGER: OLD CITY' },
        { lat: 17.4483, lng: 78.3915, type: 'warning', label: 'PREDICTED ACTIVITY: HITEC CITY' },
        { lat: 17.4126, lng: 78.4483, type: 'warning', label: 'ELEVATED RISK: BANJARA HILLS' },
        { lat: 17.4239, lng: 78.3489, type: 'safe', label: 'SAFE ZONE: GACHIBOWLI' },
        { lat: 17.4933, lng: 78.3914, type: 'safe', label: 'VERIFIED SAFE: KUKATPALLY' }
    ];

    zones.forEach(zone => {
        const color = zone.type === 'danger' ? '#ef4444' : (zone.type === 'warning' ? '#f59e0b' : '#10b981');
        
        // Circle Overlay
        L.circle([zone.lat, zone.lng], {
            color: color,
            fillColor: color,
            fillOpacity: 0.2,
            radius: 1500,
            dashArray: zone.type === 'danger' ? '5, 10' : ''
        }).addTo(mapInstance);

        // Permanent Label
        const labelIcon = L.divIcon({
            className: `map-label ${zone.type}`,
            html: zone.label,
            iconSize: [120, 20],
            iconAnchor: [60, 10]
        });
        L.marker([zone.lat, zone.lng], { icon: labelIcon }).addTo(mapInstance);
    });

    // Global Markers to show scale
    const globalMarkers = [
        { lat: 40.7128, lng: -74.0060, city: 'New York' },
        { lat: 51.5074, lng: -0.1278, city: 'London' },
        { lat: 28.6139, lng: 77.2090, city: 'Delhi' }
    ];
    globalMarkers.forEach(m => {
        L.marker([m.lat, m.lng]).addTo(mapInstance).bindPopup(m.city + ' Monitoring Active');
    });
}

// --- Charts ---
function initCharts() {
    const typeCtx = document.getElementById('crimeTypeChart').getContext('2d');
    new Chart(typeCtx, {
        type: 'pie',
        data: {
            labels: ['Theft', 'Robbery', 'Assault', 'Fraud', 'Cyber'],
            datasets: [{
                data: [35, 25, 15, 15, 10],
                backgroundColor: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    const trendCtx = document.getElementById('crimeTrendChart').getContext('2d');
    new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Crime Incidents',
                data: [65, 59, 80, 81, 56, 55],
                borderColor: '#2563eb',
                tension: 0.4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

// --- Predictions ---
function runPrediction() {
    const loc = document.getElementById('p-location').value;
    if (!loc) return alert('Please enter a location');

    const resultArea = document.getElementById('prediction-result');
    resultArea.style.display = 'block';
    resultArea.innerHTML = '<div class="loading">Analyzing data...</div>';

    fetch('/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: loc })
    })
    .then(res => res.json())
    .then(data => {
        const p = data.prediction;
        resultArea.innerHTML = `
            <div class="result-header">
                <span class="badge ${p.risk_level.toLowerCase()}">${p.risk_level} Risk</span>
                <h3>Prediction for ${p.location}</h3>
            </div>
            <div class="result-body">
                <p><strong>Confidence:</strong> ${p.confidence}</p>
                <p><strong>Recommendation:</strong> ${p.recommended_action}</p>
                <div class="mini-map-hint">Predicted Activity at: [${p.coords[0].toFixed(4)}, ${p.coords[1].toFixed(4)}]</div>
            </div>
        `;
    });
}