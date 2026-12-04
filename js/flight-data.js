// May 1 is a calculation date within the recalled May 2024 trip month,
// NOT a verified travel date. Replace with the actual date when available.
// The user supplied the times and 359-minute duration.
globalThis.flightData={departureAirport:'EWR',arrivalAirport:'LAX',departureLocal:'2024-05-01T06:55',arrivalLocal:'2024-05-01T09:54',flightDurationMinutes:359};
globalThis.fiberAllocation=FiberQuantity.calculateFiberQuantities(globalThis.flightData);
