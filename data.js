window.LUXPARK_DATA = {
  "meta": {
    "source": "demo",
    "note": "Car park names and streets are real places in Luxembourg City. Capacities, prices, rules and live occupancy are illustrative demo values. Replace them with the city's open data feed (data.public.lu) before real use."
  },
  "parkings": [
    {
      "id": "knuedler", "name": "Parking Knuedler", "district": "Ville-Haute", "kind": "garage",
      "address": "Place Guillaume II", "distKm": 0.2,
      "capacity": 420, "free": 138, "pricePerHour": 2.40, "firstHourFree": false, "dayCap": null,
      "maxStayHours": null, "hours": "06:00–24:00", "open24h": false, "freeEveningsSunday": false,
      "heightM": 2.0, "prm": true,
      "rules": "Barrier ticket system. Pay at the machine before returning to your car.",
      "ev": { "total": 8, "free": 3, "connectors": ["Type 2"], "powerKw": 22, "network": "Chargy", "chargingIncluded": false, "chargingNote": "Charging is billed separately with a Chargy card or app." }
    },
    {
      "id": "theatre", "name": "Parking Théâtre", "district": "Ville-Haute", "kind": "garage",
      "address": "Place du Théâtre", "distKm": 0.4,
      "capacity": 640, "free": 52, "pricePerHour": 2.20, "firstHourFree": false, "dayCap": null,
      "maxStayHours": null, "hours": "06:00–01:00", "open24h": false, "freeEveningsSunday": false,
      "heightM": 1.9, "prm": true,
      "rules": "Barrier ticket system. Lost-ticket fee applies.",
      "ev": { "total": 6, "free": 0, "connectors": ["Type 2"], "powerKw": 11, "network": "Chargy", "chargingIncluded": false, "chargingNote": "Charging is billed separately with a Chargy card or app." }
    },
    {
      "id": "monterey", "name": "Parking Monterey", "district": "Ville-Haute", "kind": "garage",
      "address": "Avenue Monterey", "distKm": 0.5,
      "capacity": 300, "free": 9, "pricePerHour": 2.20, "firstHourFree": false, "dayCap": null,
      "maxStayHours": null, "hours": "Open 24h", "open24h": true, "freeEveningsSunday": false,
      "heightM": 1.95, "prm": true,
      "rules": "Barrier ticket system. Open day and night.",
      "ev": null
    },
    {
      "id": "hamilius", "name": "Parking Hamilius", "district": "Ville-Haute", "kind": "garage",
      "address": "Place Hamilius", "distKm": 0.3,
      "capacity": 520, "free": 210, "pricePerHour": 2.60, "firstHourFree": false, "dayCap": null,
      "maxStayHours": null, "hours": "06:00–24:00", "open24h": false, "freeEveningsSunday": false,
      "heightM": 2.1, "prm": true,
      "rules": "Barrier ticket system. Direct access to the shopping area.",
      "ev": { "total": 10, "free": 6, "connectors": ["Type 2", "CCS"], "powerKw": 50, "network": "Chargy", "chargingIncluded": false, "chargingNote": "Charging is billed separately with a Chargy card or app." }
    },
    {
      "id": "glacis", "name": "Parking Glacis", "district": "Limpertsberg", "kind": "surface",
      "address": "Place du Glacis", "distKm": 0.9,
      "capacity": 700, "free": 305, "pricePerHour": 1.80, "firstHourFree": false, "dayCap": null,
      "maxStayHours": null, "hours": "Open 24h", "open24h": true, "freeEveningsSunday": true,
      "heightM": null, "prm": true,
      "rules": "Open-air lot. Evening and Sunday rates can differ on event days (funfair, markets).",
      "ev": null
    },
    {
      "id": "gare", "name": "Parking Gare Centrale", "district": "Gare", "kind": "garage",
      "address": "Place de la Gare", "distKm": 1.4,
      "capacity": 450, "free": 22, "pricePerHour": 2.00, "firstHourFree": false, "dayCap": null,
      "maxStayHours": null, "hours": "Open 24h", "open24h": true, "freeEveningsSunday": false,
      "heightM": 2.0, "prm": true,
      "rules": "Barrier ticket system. Busy on weekday mornings.",
      "ev": { "total": 12, "free": 5, "connectors": ["Type 2", "CCS"], "powerKw": 22, "network": "Chargy", "chargingIncluded": false, "chargingNote": "Charging is billed separately with a Chargy card or app." }
    },
    {
      "id": "bouillon", "name": "P+R Bouillon", "district": "Gare", "kind": "pr",
      "address": "Rue de Bouillon", "distKm": 2.0,
      "capacity": 1000, "free": 560, "pricePerHour": 0.50, "firstHourFree": false, "dayCap": 4.00,
      "maxStayHours": null, "hours": "Open 24h", "open24h": true, "freeEveningsSunday": false,
      "heightM": 2.1, "prm": true,
      "rules": "Park & Ride rate with a daily cap. Tram and bus connections to the centre.",
      "ev": { "total": 20, "free": 14, "connectors": ["Type 2"], "powerKw": 11, "network": "Chargy", "chargingIncluded": false, "chargingNote": "Charging is billed separately with a Chargy card or app." }
    },
    {
      "id": "auchan", "name": "Parking Auchan Kirchberg", "district": "Kirchberg", "kind": "garage",
      "address": "Rue Alphonse Weicker", "distKm": 3.6,
      "capacity": 1800, "free": 420, "pricePerHour": 1.00, "firstHourFree": true, "dayCap": null,
      "maxStayHours": null, "hours": "07:00–23:00", "open24h": false, "freeEveningsSunday": false,
      "heightM": 2.1, "prm": true,
      "rules": "First hour free for shoppers. Barrier ticket system.",
      "ev": { "total": 16, "free": 9, "connectors": ["Type 2", "CCS"], "powerKw": 50, "network": "Chargy", "chargingIncluded": false, "chargingNote": "Charging is billed separately with a Chargy card or app." }
    },
    {
      "id": "luxexpo", "name": "P+R Luxexpo", "district": "Kirchberg", "kind": "pr",
      "address": "Circuit de la Foire Internationale", "distKm": 4.2,
      "capacity": 1200, "free": 770, "pricePerHour": 0.50, "firstHourFree": false, "dayCap": 4.00,
      "maxStayHours": null, "hours": "Open 24h", "open24h": true, "freeEveningsSunday": false,
      "heightM": 2.2, "prm": true,
      "rules": "Park & Ride rate with a daily cap. Tram to the city centre.",
      "ev": { "total": 10, "free": 10, "connectors": ["Type 2"], "powerKw": 22, "network": "Chargy", "chargingIncluded": true, "chargingNote": "Charging is included in the parking fee." }
    },
    {
      "id": "cloche", "name": "Parking Cloche d'Or Shopping", "district": "Gasperich / Cloche d'Or", "kind": "garage",
      "address": "Rue de la Cloche d'Or", "distKm": 3.1,
      "capacity": 1500, "free": 610, "pricePerHour": 1.20, "firstHourFree": true, "dayCap": null,
      "maxStayHours": null, "hours": "08:00–22:00", "open24h": false, "freeEveningsSunday": false,
      "heightM": 2.0, "prm": true,
      "rules": "First hour free with shopping. Barrier ticket system.",
      "ev": { "total": 14, "free": 4, "connectors": ["Type 2", "CCS"], "powerKw": 50, "network": "Chargy", "chargingIncluded": false, "chargingNote": "Charging is billed separately with a Chargy card or app." }
    },
    {
      "id": "bonnevoie", "name": "Rue de Bonnevoie zone", "district": "Bonnevoie", "kind": "street",
      "address": "Rue de Bonnevoie", "distKm": 1.8,
      "capacity": 90, "free": 14, "pricePerHour": 1.50, "firstHourFree": false, "dayCap": null,
      "maxStayHours": 2, "hours": "Paid Mon–Sat 08:00–18:00", "open24h": false, "freeEveningsSunday": true,
      "heightM": null, "prm": true,
      "rules": "On-street pay-and-display. Maximum stay 2 hours. Free after 18:00 and on Sundays.",
      "ev": { "total": 2, "free": 1, "connectors": ["Type 2"], "powerKw": 11, "network": "Chargy", "chargingIncluded": false, "chargingNote": "Charging is billed separately with a Chargy card or app." }
    },
    {
      "id": "pasteur", "name": "Avenue Pasteur zone", "district": "Limpertsberg", "kind": "street",
      "address": "Avenue Pasteur", "distKm": 1.1,
      "capacity": 60, "free": 0, "pricePerHour": 1.80, "firstHourFree": false, "dayCap": null,
      "maxStayHours": 2, "hours": "Paid Mon–Sat 08:00–18:00", "open24h": false, "freeEveningsSunday": true,
      "heightM": null, "prm": false,
      "rules": "On-street pay-and-display. Maximum stay 2 hours. Free after 18:00 and on Sundays.",
      "ev": null
    }
  ],
  "coupons": [
    {
      "id": "c1", "code": "PARK20", "title": "20% off the first hour", "kind": "parking",
      "description": "Take 20% off the first hour at partner garages in the city centre.",
      "calc": { "kind": "percentFirstHour", "value": 20 },
      "applies": ["knuedler", "theatre", "hamilius"], "vehicle": "any",
      "validUntil": "2027-03-31", "hours": "Daily, any time",
      "conditions": "Enter the code at the pay machine. One use per ticket."
    },
    {
      "id": "c2", "code": "EV2FREE", "title": "2 free hours with an EV charge", "kind": "parking",
      "description": "Charge your electric car and get 2 hours of parking free.",
      "calc": { "kind": "freeHours", "value": 2 },
      "applies": ["auchan", "luxexpo", "cloche"], "vehicle": "ev",
      "validUntil": "2027-06-30", "hours": "Mon–Fri, 09:00–18:00",
      "conditions": "Electric vehicles only. Start a charging session and show the receipt at the exit."
    },
    {
      "id": "c3", "code": "EVENING3", "title": "Evening flat rate €3", "kind": "parking",
      "description": "Arrive after 18:00 and pay at most €3 for the evening.",
      "calc": { "kind": "flatMax", "value": 3 },
      "applies": ["gare", "hamilius"], "vehicle": "any",
      "validUntil": "2027-01-31", "hours": "Entry after 18:00",
      "conditions": "Valid for one evening per ticket. Exit before 06:00."
    },
    {
      "id": "c4", "code": "SATURDAY15", "title": "15% off on Saturdays", "kind": "parking",
      "description": "Take 15% off your total parking cost on Saturdays at the shopping garages.",
      "calc": { "kind": "percentTotal", "value": 15 },
      "applies": ["cloche", "auchan"], "vehicle": "any",
      "validUntil": "2027-02-28", "hours": "Saturdays only",
      "conditions": "Cannot be combined with the free first hour."
    },
    {
      "id": "c5", "code": "CAFE10", "title": "10% off at Café Gréng", "kind": "shop",
      "description": "Park at Knuedler and get 10% off your order at Café Gréng (demo partner).",
      "calc": { "kind": "none", "value": 0 },
      "applies": [], "nearParking": "knuedler", "vehicle": "any",
      "validUntil": "2027-03-31", "hours": "Daily until 18:00",
      "conditions": "Show your parking ticket at the till."
    }
  ]
};