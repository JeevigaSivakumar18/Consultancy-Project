// Route Optimizer JavaScript Logic

let currentRoutes = [];
let currentDestination = '';
let map = null;
let charts = {};
let routesData = [];

// Initialize Route Optimizer
document.addEventListener('DOMContentLoaded', async function() {
    await initializeRouteOptimizer();
});

async function initializeRouteOptimizer() {
    // Load routes data from CSV
    routesData = await csvLoader.loadCSV('../data/routes.csv');
    
    // Setup Event Listeners
    document.getElementById('findRoutesBtn').addEventListener('click', findRoutes);
    
    // Initialize Map
    initializeMap();
}

// Initialize Leaflet Map
function initializeMap() {
    map = L.map('map').setView([13.0827, 80.2707], 6); // Chennai coordinates
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(map);
}

// Find Routes for Selected Destination
function findRoutes() {
    const destination = document.getElementById('destination').value;
    
    if (!destination) {
        alert('Please select a destination');
        return;
    }
    
    currentDestination = destination;
    
    // Find routes from CSV data
    currentRoutes = routesData
        .filter(r => r.destination === destination)
        .map(r => ({
            id: r.route_id,
            name: r.route_name,
            distance: r.distance_km,
            estimatedTime: r.estimated_hours,
            fuelConsumption: r.avg_fuel_consumption_liters,
            carbonEmission: r.avg_carbon_emission_kg,
            roadCondition: r.road_condition,
            tollCost: r.toll_cost_inr,
            optimizationScore: r.optimization_score,
            waypoints: [r.waypoint_1, r.waypoint_2, r.waypoint_3].filter(w => w && w !== '')
        }));
    
    if (currentRoutes.length === 0) {
        document.getElementById('noResults').style.display = 'block';
        document.getElementById('resultsSection').style.display = 'none';
        return;
    }
    
    // Show results section
    document.getElementById('noResults').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'block';
    
    // Display results
    displayOptimizedRoute();
    displayAllRoutes();
    createComparisonCharts();
    updateMap();
    displayEnvironmentalImpact();
    displayRecommendations();
    
    // Smooth scroll to results
    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Display Most Optimized Route
function displayOptimizedRoute() {
    const bestRoute = currentRoutes.reduce((best, route) => 
        route.optimizationScore > best.optimizationScore ? route : best
    );
    
    document.getElementById('optimizedRouteName').textContent = bestRoute.name;
    document.getElementById('optDistance').textContent = bestRoute.distance;
    document.getElementById('optFuel').textContent = bestRoute.fuelConsumption;
    document.getElementById('optCarbon').textContent = bestRoute.carbonEmission;
    document.getElementById('optTime').textContent = bestRoute.estimatedTime.toFixed(1);
    document.getElementById('optToll').textContent = bestRoute.tollCost;
    document.getElementById('scoreValue').textContent = bestRoute.optimizationScore + '%';
    
    // Update score progress bar
    document.getElementById('scoreProgress').style.width = bestRoute.optimizationScore + '%';
}

// Display All Routes in Grid
function displayAllRoutes() {
    const routesGrid = document.getElementById('routesGrid');
    routesGrid.innerHTML = '';
    
    // Sort by optimization score
    const sortedRoutes = [...currentRoutes].sort((a, b) => b.optimizationScore - a.optimizationScore);
    
    sortedRoutes.forEach((route, index) => {
        const card = document.createElement('div');
        card.className = 'route-card';
        
        if (index === 0) {
            card.classList.add('best-route');
        }
        
        card.innerHTML = `
            <div class="route-header">
                <h4 class="route-name">${route.name}</h4>
                <span class="route-score">Score: ${route.optimizationScore}%</span>
            </div>
            
            <div class="route-details">
                <div class="detail-item">
                    <span class="icon">📏</span>
                    <span><span class="value">${route.distance}</span> km</span>
                </div>
                <div class="detail-item">
                    <span class="icon">⏱️</span>
                    <span><span class="value">${route.estimatedTime.toFixed(1)}</span> hrs</span>
                </div>
                <div class="detail-item">
                    <span class="icon">⛽</span>
                    <span><span class="value">${route.fuelConsumption}</span> L</span>
                </div>
                <div class="detail-item">
                    <span class="icon">🌱</span>
                    <span><span class="value">${route.carbonEmission}</span> kg CO₂</span>
                </div>
                <div class="detail-item">
                    <span class="icon">💰</span>
                    <span>Toll: ₹<span class="value">${route.tollCost}</span></span>
                </div>
                <div class="detail-item">
                    <span class="icon">🛣️</span>
                    <span class="value condition-${route.roadCondition}">${route.roadCondition}</span>
                </div>
            </div>
            
            <div class="route-waypoints">
                <h4>📍 Waypoints:</h4>
                <div class="waypoints-list">
                    ${route.waypoints.map(w => `<span class="waypoint">${w}</span>`).join('')}
                </div>
            </div>
        `;
        
        routesGrid.appendChild(card);
    });
}

// Create Comparison Charts
function createComparisonCharts() {
    // Clean up existing charts
    Object.values(charts).forEach(chart => chart.destroy());
    charts = {};
    
    createDistanceChart();
    createFuelCarbonChart();
    createCostChart();
}

// Distance Comparison Chart
function createDistanceChart() {
    const ctx = document.getElementById('distanceChart').getContext('2d');
    
    charts.distance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: currentRoutes.map(r => r.name.split(' ')[0] + '...'),
            datasets: [{
                label: 'Distance (km)',
                data: currentRoutes.map(r => r.distance),
                backgroundColor: currentRoutes.map((r, i) => 
                    i === 0 ? 'rgba(40, 167, 69, 0.8)' : 'rgba(102, 126, 234, 0.6)'
                ),
                borderColor: currentRoutes.map((r, i) => 
                    i === 0 ? '#28a745' : '#667eea'
                ),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Distance (km)' }
                }
            }
        }
    });
}

// Fuel and Carbon Comparison Chart
function createFuelCarbonChart() {
    const ctx = document.getElementById('fuelCarbonChart').getContext('2d');
    
    charts.fuelCarbon = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: currentRoutes.map(r => r.name.split(' ')[0] + '...'),
            datasets: [
                {
                    label: 'Fuel (L)',
                    data: currentRoutes.map(r => r.fuelConsumption),
                    backgroundColor: 'rgba(255, 193, 7, 0.6)',
                    borderColor: '#ffc107',
                    borderWidth: 2,
                    yAxisID: 'y'
                },
                {
                    label: 'Carbon (kg CO₂)',
                    data: currentRoutes.map(r => r.carbonEmission),
                    backgroundColor: 'rgba(220, 53, 69, 0.6)',
                    borderColor: '#dc3545',
                    borderWidth: 2,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: 'Fuel (L)' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: 'Carbon (kg CO₂)' },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}

// Cost Analysis Chart
function createCostChart() {
    const ctx = document.getElementById('costChart').getContext('2d');
    
    // Calculate total cost (fuel + toll)
    const fuelCostPerLiter = 90; // ₹90 per liter
    const totalCosts = currentRoutes.map(r => 
        (r.fuelConsumption * fuelCostPerLiter) + r.tollCost
    );
    
    charts.cost = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: currentRoutes.map(r => r.name.split(' ')[0] + '...'),
            datasets: [
                {
                    label: 'Fuel Cost (₹)',
                    data: currentRoutes.map(r => r.fuelConsumption * fuelCostPerLiter),
                    backgroundColor: 'rgba(23, 162, 184, 0.6)',
                    borderColor: '#17a2b8',
                    borderWidth: 2
                },
                {
                    label: 'Toll Cost (₹)',
                    data: currentRoutes.map(r => r.tollCost),
                    backgroundColor: 'rgba(108, 117, 125, 0.6)',
                    borderColor: '#6c757d',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                x: { stacked: true },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    title: { display: true, text: 'Cost (₹)' }
                }
            }
        }
    });
}

// Update Map with Route Visualization
function updateMap() {
    // Clear existing markers and layers
    map.eachLayer(layer => {
        if (layer instanceof L.Marker || layer instanceof L.Polyline) {
            map.removeLayer(layer);
        }
    });
    
    // City coordinates (approximate)
    const cityCoords = {
        'Chennai': [13.0827, 80.2707],
        'Bangalore': [12.9716, 77.5946],
        'Mumbai': [19.0760, 72.8777],
        'Delhi': [28.7041, 77.1025],
        'Kolkata': [22.5726, 88.3639],
        'Hyderabad': [17.3850, 78.4867],
        'Pune': [18.5204, 73.8567],
        'Vellore': [12.9165, 79.1325],
        'Nellore': [14.4426, 79.9865],
        'Vijayawada': [16.5062, 80.6480]
    };
    
    const origin = 'Chennai';
    const destination = currentDestination;
    
    // Add origin marker
    L.marker(cityCoords[origin])
        .addTo(map)
        .bindPopup(`<b>${origin}</b><br>Origin`)
        .openPopup();
    
    // Add destination marker
    L.marker(cityCoords[destination])
        .addTo(map)
        .bindPopup(`<b>${destination}</b><br>Destination`);
    
    // Draw best route line
    const bestRoute = currentRoutes.reduce((best, route) => 
        route.optimizationScore > best.optimizationScore ? route : best
    );
    
    const routeCoords = [cityCoords[origin]];
    
    // Add waypoint coordinates if available
    bestRoute.waypoints.forEach(waypoint => {
        if (cityCoords[waypoint]) {
            routeCoords.push(cityCoords[waypoint]);
            // Add waypoint markers
            L.marker(cityCoords[waypoint])
                .addTo(map)
                .bindPopup(`<b>${waypoint}</b><br>Waypoint`);
        }
    });
    
    routeCoords.push(cityCoords[destination]);
    
    // Draw polyline
    L.polyline(routeCoords, {
        color: '#28a745',
        weight: 4,
        opacity: 0.7
    }).addTo(map);
    
    // Fit map to show all markers
    const bounds = L.latLngBounds(routeCoords);
    map.fitBounds(bounds, { padding: [50, 50] });
}

// Display Environmental Impact Comparison
function displayEnvironmentalImpact() {
    const container = document.getElementById('impactComparison');
    container.innerHTML = '';
    
    // Sort by carbon emission (lowest first)
    const sortedRoutes = [...currentRoutes].sort((a, b) => a.carbonEmission - b.carbonEmission);
    const maxCarbon = Math.max(...currentRoutes.map(r => r.carbonEmission));
    
    sortedRoutes.forEach(route => {
        const row = document.createElement('div');
        row.className = 'impact-row';
        
        const percentage = (route.carbonEmission / maxCarbon) * 100;
        
        row.innerHTML = `
            <div class="impact-route-name">${route.name.split(' ')[0]}...</div>
            <div class="impact-bar-container">
                <div class="impact-bar" style="width: ${percentage}%">
                    ${route.carbonEmission} kg
                </div>
            </div>
            <div class="impact-value">${route.carbonEmission} kg CO₂</div>
        `;
        
        container.appendChild(row);
    });
}

// Display Recommendations
function displayRecommendations() {
    const container = document.getElementById('recommendations');
    container.innerHTML = '';
    
    const bestRoute = currentRoutes.reduce((best, route) => 
        route.optimizationScore > best.optimizationScore ? route : best
    );
    
    const recommendations = [
        {
            title: '🌟 Optimal Choice',
            text: `${bestRoute.name} offers the best balance of distance, fuel efficiency, and road conditions with an optimization score of ${bestRoute.optimizationScore}%.`
        },
        {
            title: '💰 Cost Savings',
            text: `By choosing the optimized route, you can save approximately ₹${calculateSavings().toLocaleString()} compared to the least efficient option.`
        },
        {
            title: '🌱 Environmental Impact',
            text: `The best route reduces carbon emissions by ${calculateCarbonSavings()} kg CO₂ compared to the highest-emission route.`
        },
        {
            title: '⏱️ Time Efficiency',
            text: `Estimated travel time: ${bestRoute.estimatedTime.toFixed(1)} hours. Plan for rest stops every 4-5 hours for driver safety.`
        },
        {
            title: '🛣️ Road Conditions',
            text: `Route has ${bestRoute.roadCondition} road conditions. ${getRoadAdvice(bestRoute.roadCondition)}`
        },
        {
            title: '📊 Performance Tip',
            text: `Maintain steady speeds between 60-70 km/h for optimal fuel efficiency. Avoid sudden acceleration and braking.`
        }
    ];
    
    recommendations.forEach(rec => {
        const card = document.createElement('div');
        card.className = 'recommendation-card';
        card.innerHTML = `
            <h4>${rec.title}</h4>
            <p>${rec.text}</p>
        `;
        container.appendChild(card);
    });
}

// Helper: Calculate Cost Savings
function calculateSavings() {
    const fuelCostPerLiter = 90;
    const bestRoute = currentRoutes.reduce((best, route) => 
        route.optimizationScore > best.optimizationScore ? route : best
    );
    const worstRoute = currentRoutes.reduce((worst, route) => 
        route.optimizationScore < worst.optimizationScore ? route : worst
    );
    
    const bestCost = (bestRoute.fuelConsumption * fuelCostPerLiter) + bestRoute.tollCost;
    const worstCost = (worstRoute.fuelConsumption * fuelCostPerLiter) + worstRoute.tollCost;
    
    return worstCost - bestCost;
}

// Helper: Calculate Carbon Savings
function calculateCarbonSavings() {
    const bestRoute = currentRoutes.reduce((best, route) => 
        route.optimizationScore > best.optimizationScore ? route : best
    );
    const worstRoute = currentRoutes.reduce((worst, route) => 
        route.carbonEmission > worst.carbonEmission ? route : worst
    );
    
    return worstRoute.carbonEmission - bestRoute.carbonEmission;
}

// Helper: Get Road Advice
function getRoadAdvice(condition) {
    const advice = {
        'excellent': 'Smooth highways with minimal traffic. Ideal for maintaining consistent speeds.',
        'good': 'Well-maintained roads with occasional traffic. Monitor weather conditions.',
        'average': 'Mixed road quality. Drive cautiously and plan for potential delays.'
    };
    return advice[condition] || 'Check current road conditions before departure.';
}