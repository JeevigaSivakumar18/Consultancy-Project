// Annual Report JavaScript - 2025

// Annual data (hardcoded as it's historical year-end data)
const ANNUAL_DATA = {
    monthly: [
        { month: "January", trips: 95, distance: 14850, fuel: 3480, carbon: 9252, fuelSaved: 485 },
        { month: "February", trips: 88, distance: 13760, fuel: 3220, carbon: 8566, fuelSaved: 445 },
        { month: "March", trips: 102, distance: 15810, fuel: 3730, carbon: 9919, fuelSaved: 520 },
        { month: "April", trips: 98, distance: 15260, fuel: 3590, carbon: 9547, fuelSaved: 495 },
        { month: "May", trips: 110, distance: 17050, fuel: 4020, carbon: 10693, fuelSaved: 580 },
        { month: "June", trips: 105, distance: 16320, fuel: 3840, carbon: 10214, fuelSaved: 555 },
        { month: "July", trips: 115, distance: 17820, fuel: 4200, carbon: 11172, fuelSaved: 615 },
        { month: "August", trips: 108, distance: 16740, fuel: 3950, carbon: 10507, fuelSaved: 570 },
        { month: "September", trips: 100, distance: 15540, fuel: 3660, carbon: 9733, fuelSaved: 525 },
        { month: "October", trips: 112, distance: 17360, fuel: 4090, carbon: 10879, fuelSaved: 595 },
        { month: "November", trips: 106, distance: 16470, fuel: 3880, carbon: 10320, fuelSaved: 560 },
        { month: "December", trips: 108, distance: 16520, fuel: 4020, carbon: 10694, fuelSaved: 575 }
    ],
    
    topDrivers: [
        { rank: 1, name: "Prakash Sharma", trips: 70, efficiency: 4.40, carbon: 94, rating: 4.9 },
        { rank: 2, name: "Ashok Mehta", trips: 67, efficiency: 4.40, carbon: 93, rating: 4.8 },
        { rank: 3, name: "Rajesh Kumar", trips: 78, efficiency: 4.30, carbon: 95, rating: 4.8 },
        { rank: 4, name: "Sanjay Patel", trips: 64, efficiency: 4.30, carbon: 95, rating: 4.7 },
        { rank: 5, name: "Karthik Menon", trips: 65, efficiency: 4.40, carbon: 94, rating: 4.8 },
        { rank: 6, name: "Naresh Reddy", trips: 71, efficiency: 4.30, carbon: 96, rating: 4.7 },
        { rank: 7, name: "Venkatesh Reddy", trips: 65, efficiency: 4.20, carbon: 96, rating: 4.7 },
        { rank: 8, name: "Anil Verma", trips: 66, efficiency: 4.20, carbon: 97, rating: 4.6 },
        { rank: 9, name: "Suresh Babu", trips: 72, efficiency: 4.10, carbon: 98, rating: 4.6 },
        { rank: 10, name: "Mohan Lal", trips: 63, efficiency: 4.20, carbon: 97, rating: 4.6 }
    ]
};

// Initialize Annual Report
document.addEventListener('DOMContentLoaded', function() {
    initializeAnnualReport();
});

function initializeAnnualReport() {
    // Create all charts
    createAnnualTrendsChart();
    createFuelTrendChart();
    createCarbonTrendChart();
    createSavingsChart();
    createQuarterlyChart();
    
    // Populate tables
    populateMonthlyTable();
    populateTopDriversTable();
}

// Create Annual Trends Chart (Trips + Distance)
function createAnnualTrendsChart() {
    const ctx = document.getElementById('annualTrendsChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ANNUAL_DATA.monthly.map(m => m.month.substring(0, 3)),
            datasets: [
                {
                    label: 'Monthly Trips',
                    data: ANNUAL_DATA.monthly.map(m => m.trips),
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    yAxisID: 'y',
                    fill: true
                },
                {
                    label: 'Distance (100s of km)',
                    data: ANNUAL_DATA.monthly.map(m => m.distance / 100),
                    borderColor: '#764ba2',
                    backgroundColor: 'rgba(118, 75, 162, 0.1)',
                    tension: 0.4,
                    yAxisID: 'y1',
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: true, position: 'top' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.datasetIndex === 1) {
                                label += (context.parsed.y * 100).toFixed(0) + ' km';
                            } else {
                                label += context.parsed.y;
                            }
                            return label;
                        }
                    }
                }
            },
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
                    title: { display: true, text: 'Distance (100s km)' },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}

// Create Fuel Trend Chart
function createFuelTrendChart() {
    const ctx = document.getElementById('fuelTrendChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ANNUAL_DATA.monthly.map(m => m.month.substring(0, 3)),
            datasets: [{
                label: 'Fuel Consumed (L)',
                data: ANNUAL_DATA.monthly.map(m => m.fuel),
                backgroundColor: 'rgba(255, 193, 7, 0.7)',
                borderColor: '#ffc107',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { display: true } },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Liters' }
                }
            }
        }
    });
}

// Create Carbon Trend Chart
function createCarbonTrendChart() {
    const ctx = document.getElementById('carbonTrendChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ANNUAL_DATA.monthly.map(m => m.month.substring(0, 3)),
            datasets: [{
                label: 'Carbon Emission (kg CO₂)',
                data: ANNUAL_DATA.monthly.map(m => m.carbon),
                borderColor: '#dc3545',
                backgroundColor: 'rgba(220, 53, 69, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { display: true } },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'kg CO₂' }
                }
            }
        }
    });
}

// Create Savings Chart
function createSavingsChart() {
    const ctx = document.getElementById('savingsChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ANNUAL_DATA.monthly.map(m => m.month.substring(0, 3)),
            datasets: [{
                label: 'Fuel Saved (L)',
                data: ANNUAL_DATA.monthly.map(m => m.fuelSaved),
                backgroundColor: 'rgba(40, 167, 69, 0.7)',
                borderColor: '#28a745',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: true },
                tooltip: {
                    callbacks: {
                        afterLabel: function(context) {
                            const savings = context.parsed.y * 90; // ₹90 per liter
                            return 'Savings: ₹' + savings.toLocaleString('en-IN');
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Liters Saved' }
                }
            }
        }
    });
}

// Create Quarterly Comparison Chart
function createQuarterlyChart() {
    const ctx = document.getElementById('quarterlyChart').getContext('2d');
    
    // Calculate quarterly data
    const quarters = [
        {
            name: 'Q1 (Jan-Mar)',
            trips: ANNUAL_DATA.monthly.slice(0, 3).reduce((sum, m) => sum + m.trips, 0),
            fuel: ANNUAL_DATA.monthly.slice(0, 3).reduce((sum, m) => sum + m.fuel, 0),
            carbon: ANNUAL_DATA.monthly.slice(0, 3).reduce((sum, m) => sum + m.carbon, 0)
        },
        {
            name: 'Q2 (Apr-Jun)',
            trips: ANNUAL_DATA.monthly.slice(3, 6).reduce((sum, m) => sum + m.trips, 0),
            fuel: ANNUAL_DATA.monthly.slice(3, 6).reduce((sum, m) => sum + m.fuel, 0),
            carbon: ANNUAL_DATA.monthly.slice(3, 6).reduce((sum, m) => sum + m.carbon, 0)
        },
        {
            name: 'Q3 (Jul-Sep)',
            trips: ANNUAL_DATA.monthly.slice(6, 9).reduce((sum, m) => sum + m.trips, 0),
            fuel: ANNUAL_DATA.monthly.slice(6, 9).reduce((sum, m) => sum + m.fuel, 0),
            carbon: ANNUAL_DATA.monthly.slice(6, 9).reduce((sum, m) => sum + m.carbon, 0)
        },
        {
            name: 'Q4 (Oct-Dec)',
            trips: ANNUAL_DATA.monthly.slice(9, 12).reduce((sum, m) => sum + m.trips, 0),
            fuel: ANNUAL_DATA.monthly.slice(9, 12).reduce((sum, m) => sum + m.fuel, 0),
            carbon: ANNUAL_DATA.monthly.slice(9, 12).reduce((sum, m) => sum + m.carbon, 0)
        }
    ];
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: quarters.map(q => q.name),
            datasets: [
                {
                    label: 'Trips',
                    data: quarters.map(q => q.trips),
                    backgroundColor: 'rgba(102, 126, 234, 0.7)',
                    borderColor: '#667eea',
                    borderWidth: 2
                },
                {
                    label: 'Fuel (100s L)',
                    data: quarters.map(q => q.fuel / 100),
                    backgroundColor: 'rgba(255, 193, 7, 0.7)',
                    borderColor: '#ffc107',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { display: true } },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Value' }
                }
            }
        }
    });
}

// Populate Monthly Summary Table
function populateMonthlyTable() {
    const tbody = document.getElementById('monthlyTableBody');
    tbody.innerHTML = '';
    
    ANNUAL_DATA.monthly.forEach(month => {
        const efficiency = (month.distance / month.fuel).toFixed(2);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${month.month}</td>
            <td>${month.trips}</td>
            <td>${month.distance.toLocaleString()}</td>
            <td>${month.fuel.toLocaleString()}</td>
            <td>${month.carbon.toLocaleString()}</td>
            <td>${month.fuelSaved}</td>
            <td>${efficiency}</td>
        `;
        tbody.appendChild(row);
    });
}

// Populate Top Drivers Table
function populateTopDriversTable() {
    const tbody = document.getElementById('topDriversBody');
    tbody.innerHTML = '';
    
    ANNUAL_DATA.topDrivers.forEach(driver => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${driver.rank}</strong></td>
            <td>${driver.name}</td>
            <td>${driver.trips}</td>
            <td>${driver.efficiency.toFixed(2)}</td>
            <td>${driver.carbon}</td>
            <td>⭐ ${driver.rating.toFixed(1)}</td>
        `;
        tbody.appendChild(row);
    });
}