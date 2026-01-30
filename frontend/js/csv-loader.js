// csv-loader.js
// Global CSV loader utility (no modules, works with script tags)

const csvLoader = {
    async loadCSV(path) {
        const response = await fetch(path);
        const text = await response.text();

        const lines = text.trim().split('\n');
        const headers = lines.shift().split(',');

        return lines.map(line => {
            const values = line.split(',');
            const obj = {};
            headers.forEach((h, i) => {
                obj[h.trim()] = isNaN(values[i]) ? values[i] : Number(values[i]);
            });
            return obj;
        });
    },

    async loadAllData() {
        const [trips, drivers, vehicles, routes] = await Promise.all([
            this.loadCSV('../data/trips_january_2026.csv'),
            this.loadCSV('../data/drivers.csv'),
            this.loadCSV('../data/vehicles.csv'),
            this.loadCSV('../data/routes.csv')
        ]);

        return { trips, drivers, vehicles, routes };
    },

    calculateStats(trips) {
        const totalTrips = trips.length;
        const totalDistance = trips.reduce((s, t) => s + t.distance_km, 0);
        const totalFuel = trips.reduce((s, t) => s + t.fuel_consumed_liters, 0);

        return {
            totalTrips,
            completedTrips: trips.filter(t => t.delivery_status === 'delivered').length,
            inTransitTrips: trips.filter(t => t.delivery_status !== 'delivered').length,
            totalDistance,
            totalFuel,
            avgFuelPerTrip: totalFuel / totalTrips,
            avgEfficiency: totalDistance / totalFuel,
            totalCarbon: totalFuel * 2.66,
            avgCarbonPerTrip: (totalFuel * 2.66) / totalTrips,
            optimizedTrips: trips.filter(t => t.optimized === 'yes').length,
            nonOptimizedTrips: trips.filter(t => t.optimized !== 'yes').length
        };
    },

    calculateFuelSavings(trips) {
        return trips.reduce((s, t) => s + (t.fuel_saved_liters || 0), 0);
    },

    groupTripsByDate(trips) {
        const map = {};
        trips.forEach(t => {
            if (!map[t.date]) {
                map[t.date] = { date: t.date, totalTrips: 0, totalFuel: 0 };
            }
            map[t.date].totalTrips++;
            map[t.date].totalFuel += t.fuel_consumed_liters;
        });
        return Object.values(map);
    },

    getVehicleUtilization(trips, vehicles) {
        return vehicles.map(v => {
            const vt = trips.filter(t => t.vehicle_id === v.vehicle_id);
            const totalDistance = vt.reduce((s, t) => s + t.distance_km, 0);
            const totalFuel = vt.reduce((s, t) => s + t.fuel_consumed_liters, 0);
            return {
                id: v.vehicle_id,
                trips: vt.length,
                totalDistance,
                totalFuel,
                avgEfficiency: totalFuel ? totalDistance / totalFuel : 0
            };
        }).sort((a, b) => b.trips - a.trips);
    },

    getTopRoutes(trips, limit = 5) {
        const map = {};
        trips.forEach(t => {
            const key = `${t.origin} → ${t.destination}`;
            map[key] = (map[key] || 0) + 1;
        });
        return Object.entries(map)
            .map(([route, count]) => ({ route, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, limit);
    },

    getDriverPerformance(trips, drivers) {
        return drivers.map(d => {
            const dt = trips.filter(t => t.driver_id === d.driver_id);
            const distance = dt.reduce((s, t) => s + t.distance_km, 0);
            const fuel = dt.reduce((s, t) => s + t.fuel_consumed_liters, 0);

            return {
                id: d.driver_id,
                name: d.name,
                status: d.status,
                trips: dt.length,
                totalDistance: distance,
                avgEfficiency: fuel ? distance / fuel : 0,
                avgCarbon: fuel * 2.66,
                rating: d.rating || 4.0
            };
        });
    }
};
