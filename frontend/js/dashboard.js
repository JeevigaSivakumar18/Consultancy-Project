// Dashboard JavaScript - January 2026 (CSV Backend)

let dashboardData = null;
let charts = {};

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', async function() {
    try {
        await initializeDashboard();
    } catch (error) {
        console.error('Dashboard initialization error:', error);
        showError('Failed to load dashboard data. Please refresh the page.');
    }
});

async function initializeDashboard() {
    // Load all CSV data
    dashboardData = await csvLoader.loadAllData();
    
    // Calculate statistics
    const stats = csvLoader.calculateStats(dashboardData.trips);
    const fuelSavings = csvLoader.calculateFuelSavings(dashboardData.trips);
    
    // Update KPI Cards
    updateKPICards(stats, fuelSavings);
    
    // Create Charts
    createDailyChart();
    createOptimizationChart();
    createUtilizationChart();
    createRoutesChart();
    createDriverEfficiencyChart();
    
    // Populate Tables
    populateDriverTable();
    populateVehicleTable();
    populateRecentTripsTable();
    
    // Update Environmental Impact
    updateEnvironmentalImpact(stats, fuelSavings);
}

// Update KPI Cards
function updateKPICards(stats, fuelSavings) {
    // Total Trips
    animateValue('totalTrips', 0, stats.totalTrips, 1000);
    document.getElementById('tripsTrend').textContent = `${stats.completedTrips} completed, ${stats.inTransitTrips} in transit`;
    
    // Total Distance
    animateValue('totalDistance', 0, Math.round(stats.totalDistance), 1000);
    const avgDistancePerTrip = Math.round(stats.totalDistance / stats.totalTrips);
    document.getElementById('distanceTrend').textContent = `Avg: ${avgDistancePerTrip} km/trip`;
    
    // Total Fuel
    animateValue('totalFuel', 0, Math.round(stats.totalFuel), 1000);
    document.getElementById('fuelTrend').textContent = `Avg: ${stats.avgFuelPerTrip.toFixed(1)} L/trip`;
    document.getElementById('fuelTrend').className = 'kpi-trend negative';
    
    // Fuel Saved
    animateValue('fuelSaved', 0, Math.round(fuelSavings), 1000);
    
    // Carbon Emission
    animateValue('carbonEmission', 0, Math.round(stats.totalCarbon), 1000);
    document.getElementById('carbonTrend').textContent = `Avg: ${stats.avgCarbonPerTrip.toFixed(0)} kg/trip`;
    document.getElementById('carbonTrend').className = 'kpi-trend negative';
    
    // Average Efficiency
    animateValue('avgEfficiency', 0, stats.avgEfficiency, 1000, '', 2);
    const improvementPercent = ((stats.avgEfficiency - 4.0) / 4.0 * 100).toFixed(1);
    document.getElementById('efficiencyTrend').textContent = `+${improvementPercent}% vs baseline`;
}

// Animate Number Values
function animateValue(id, start, end, duration, suffix = '', decimals = 0) {
    const element = document.getElementById(id);
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = current.toFixed(decimals).toLocaleString() + suffix;
    }, 16);
}

// Create Daily Trips & Fuel Chart
function createDailyChart() {
    const ctx = document.getElementById('dailyChart').getContext('2d');
    const dailyData = csvLoader.groupTripsByDate(dashboardData.trips);
    
    charts.daily = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dailyData.map(d => new Date(d.date).getDate() + ' Jan'),
            datasets: [
                {
                    label: 'Trips',
                    data: dailyData.map(d => d.totalTrips),
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    yAxisID: 'y'
                },
                {
                    label: 'Fuel (L)',
                    data: dailyData.map(d => d.totalFuel),
                    borderColor: '#764ba2',
                    backgroundColor: 'rgba(118, 75, 162, 0.1)',
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: { mode: 'index', intersect: false },
            plugins: { legend: { display: true, position: 'top' } },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: 'Number of Trips' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: 'Fuel (L)' },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}

// Create Optimization Impact Chart
