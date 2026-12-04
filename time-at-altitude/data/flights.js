/* User records with explicitly qualified external research. */
window.FLIGHT_DATA = {
  "airports": {
    "JFK": {
      "name": "New York · Kennedy",
      "lat": 40.6413,
      "lon": -73.7781,
      "zone": "America/New_York"
    },
    "LHR": {
      "name": "London · Heathrow",
      "lat": 51.47,
      "lon": -0.4543,
      "zone": "Europe/London"
    },
    "STN": {
      "name": "London · Stansted",
      "lat": 51.885,
      "lon": 0.235,
      "zone": "Europe/London"
    },
    "FCO": {
      "name": "Rome · Fiumicino",
      "lat": 41.8003,
      "lon": 12.2389,
      "zone": "Europe/Rome"
    },
    "HKG": {
      "name": "Hong Kong",
      "lat": 22.308,
      "lon": 113.9185,
      "zone": "Asia/Hong_Kong"
    },
    "PEK": {
      "name": "Beijing · Capital",
      "lat": 40.0799,
      "lon": 116.6031,
      "zone": "Asia/Shanghai"
    },
    "LIS": {
      "name": "Lisbon",
      "lat": 38.7742,
      "lon": -9.1342,
      "zone": "Europe/Lisbon"
    },
    "RAK": {
      "name": "Marrakech",
      "lat": 31.6069,
      "lon": -8.0363,
      "zone": "Africa/Casablanca"
    },
    "PVG": {
      "name": "Shanghai · Pudong",
      "lat": 31.1443,
      "lon": 121.8083,
      "zone": "Asia/Shanghai"
    },
    "SHA": {
      "name": "Shanghai · Hongqiao",
      "lat": 31.1979,
      "lon": 121.3363,
      "zone": "Asia/Shanghai"
    },
    "LON": {
      "name": "London · airport unconfirmed",
      "zone": "Europe/London"
    },
    "LGW": {
      "name": "London · Gatwick",
      "lat": 51.1537,
      "lon": -0.1821,
      "zone": "Europe/London"
    }
  },
  "flights": [
    {
      "id": "new-york-london",
      "date": "2026-01-27",
      "order": 0,
      "route": [
        "JFK",
        "LHR"
      ],
      "status": "scheduled",
      "note": "Ticket schedule · illustrative activities · estimated sky",
      "raw": "2026, JFK 21:14 → LHR next day 04:23; date not provided.",
      "legs": [
        [
          "JFK",
          "LHR",
          "2026-01-27T21:30:00-05:00",
          "2026-01-28T09:20:00+00:00"
        ]
      ],
      "airline": "Delta",
      "flightNumbers": [
        "DL5990"
      ],
      "seat": "26H",
      "source": "Delta ticket screenshot; scheduled times, operating carrier not supplied",
      "research": {
        "checked": "2026-11-20",
        "scheduledOperatingFlight": "VS10",
        "scheduledOperator": "Virgin Atlantic",
        "scheduledAircraft": "A330-900neo",
        "actualAircraft": "unconfirmed; search snippets conflict with schedule and opened history page did not reproduce date",
        "seatAssessment": "26H is aisle-side in researched Premium layouts. Right-side outward view is a scenario, not confirmed gaze.",
        "viewAssumption": "starboard (heading +90 degrees), not a guaranteed window view",
        "sources": [
          "https://info.flightmapper.net/flight/Delta_Air_Lines_DL_5990",
          "https://www.virginatlantic.com/experience/meet-our-fleet/airbus-a330neo",
          "https://www.virginatlantic.com/experience/meet-our-fleet/airbus-a350",
          "https://knowmyseat.com/aircraft/vs-virgin-atlantic--a350-1000-v-1"
        ]
      }
    },
    {
      "id": "london-beijing-shanghai",
      "date": "2026-03-23",
      "route": [
        "LHR",
        "PEK",
        "SHA"
      ],
      "airline": "Air China",
      "flightNumbers": [
        "CA938",
        "CA1549"
      ],
      "source": "Air China history screenshots; Beijing arrival on Mar 24 inferred from timezone chronology",
      "legs": [
        [
          "LHR",
          "PEK",
          "2026-03-23T20:54:00+00:00",
          "2026-03-24T14:06:00+08:00"
        ],
        [
          "PEK",
          "SHA",
          "2026-03-24T16:40:00+08:00",
          "2026-03-24T18:28:00+08:00"
        ]
      ]
    },
    {
      "id": "shanghai-gatwick",
      "date": "2026-03-28",
      "route": [
        "PVG",
        "LGW"
      ],
      "airline": "Air China",
      "flightNumbers": [
        "CA847"
      ],
      "source": "Air China history screenshot",
      "legs": [
        [
          "PVG",
          "LGW",
          "2026-03-28T03:13:00+08:00",
          "2026-03-28T07:12:00+00:00"
        ]
      ]
    },
    {
      "id": "london-rome",
      "date": "2026-04-05",
      "route": [
        "LHR",
        "FCO"
      ],
      "legs": [
        [
          "LHR",
          "FCO",
          "2026-04-05T10:41:00+01:00",
          "2026-04-05T14:04:00+02:00"
        ]
      ],
      "flightNumbers": [
        "BA0552"
      ],
      "airline": "British Airways",
      "scheduledLegs": [
        [
          "LHR",
          "FCO",
          "2026-04-05T10:40:00+01:00",
          "2026-04-05T14:20:00+02:00"
        ]
      ],
      "source": "User-reported journey times retained; ticket schedule stored separately"
    },
    {
      "id": "rome-london",
      "date": "2026-04-08",
      "route": [
        "FCO",
        "LHR"
      ],
      "legs": [
        [
          "FCO",
          "LHR",
          "2026-04-08T06:45:00+02:00",
          "2026-04-08T08:35:00+01:00"
        ]
      ],
      "flightNumbers": [
        "BA0565"
      ],
      "airline": "British Airways"
    },
    {
      "id": "london-hong-kong",
      "date": "2026-04-10",
      "route": [
        "LHR",
        "HKG"
      ],
      "reportedMinutes": 770,
      "legs": [
        [
          "LHR",
          "HKG",
          "2026-04-10T18:20:00+01:00",
          "2026-04-11T14:10:00+08:00"
        ]
      ]
    },
    {
      "id": "hong-kong-london",
      "date": "2026-04-15",
      "route": [
        "HKG",
        "PEK",
        "LHR"
      ],
      "reportedLegMinutes": [
        210,
        655
      ],
      "legs": [
        [
          "HKG",
          "PEK",
          "2026-04-15T10:39:00+08:00",
          "2026-04-15T13:29:00+08:00"
        ],
        [
          "PEK",
          "LHR",
          "2026-04-15T17:15:00+08:00",
          "2026-04-15T20:51:00+01:00"
        ]
      ],
      "flightNumbers": [
        "CA108",
        "CA855"
      ],
      "airline": "Air China",
      "source": "Air China history screenshots",
      "originalReportedLegs": [
        [
          "HKG",
          "PEK",
          "2026-04-15T10:30:00+08:00",
          "2026-04-15T14:00:00+08:00"
        ],
        [
          "PEK",
          "LHR",
          "2026-04-15T16:30:00+08:00",
          "2026-04-15T20:25:00+01:00"
        ]
      ]
    },
    {
      "id": "london-lisbon",
      "date": "2026-05-22",
      "route": [
        "STN",
        "LIS"
      ],
      "legs": [
        [
          "STN",
          "LIS",
          "2026-05-22T07:55:00+01:00",
          "2026-05-22T10:45:00+01:00"
        ]
      ],
      "flightNumbers": [
        "FR715"
      ],
      "airline": "Ryanair"
    },
    {
      "id": "lisbon-london",
      "date": "2026-05-25",
      "route": [
        "LIS",
        "STN"
      ],
      "legs": [
        [
          "LIS",
          "STN",
          "2026-05-25T18:20:00+01:00",
          "2026-05-25T21:05:00+01:00"
        ]
      ],
      "flightNumbers": [
        "FR1081"
      ],
      "airline": "Ryanair"
    },
    {
      "id": "london-marrakech",
      "date": "2026-05-29",
      "route": [
        "STN",
        "RAK"
      ],
      "reportedMinutes": 220,
      "legs": [
        [
          "STN",
          "RAK",
          "2026-05-29T09:55:00+01:00",
          "2026-05-29T13:35:00+01:00"
        ]
      ],
      "flightNumbers": [
        "RK7870"
      ],
      "airline": "Ryanair UK"
    },
    {
      "id": "marrakech-london",
      "date": "2026-06-02",
      "route": [
        "RAK",
        "STN"
      ],
      "reportedMinutes": 215,
      "legs": [
        [
          "RAK",
          "STN",
          "2026-06-02T12:20:00+01:00",
          "2026-06-02T15:55:00+01:00"
        ]
      ],
      "flightNumbers": [
        "RK3557"
      ],
      "airline": "Ryanair UK"
    },
    {
      "id": "london-shanghai",
      "date": "2026-06-10",
      "route": [
        "LGW",
        "PVG"
      ],
      "note": "History record · illustrative activities · estimated sky",
      "raw": "伦敦牛瓦克 6月10日 11:15 → 浦东6月11日05:45",
      "legs": [
        [
          "LGW",
          "PVG",
          "2026-06-10T11:31:00+01:00",
          "2026-06-11T05:14:00+08:00"
        ]
      ],
      "airline": "Air China",
      "flightNumbers": [
        "CA848"
      ],
      "source": "Air China history screenshot",
      "originalReportedLegs": [
        [
          "LON",
          "PVG",
          "2026-06-10T11:15:00+01:00",
          "2026-06-11T05:45:00+08:00"
        ]
      ]
    },
    {
      "id": "shanghai-new-york",
      "date": "2026-08-23",
      "route": [
        "PVG",
        "PEK",
        "JFK"
      ],
      "reportedLegMinutes": [
        108,
        862
      ],
      "legs": [
        [
          "PVG",
          "PEK",
          "2026-08-23T15:00:00+08:00",
          "2026-08-23T16:48:00+08:00"
        ],
        [
          "PEK",
          "JFK",
          "2026-08-23T19:56:00+08:00",
          "2026-08-23T22:18:00-04:00"
        ]
      ],
      "originalReportedLegs": [
        [
          "SHA",
          "PEK",
          "2026-08-23T15:00:00+08:00",
          "2026-08-23T16:48:00+08:00"
        ],
        [
          "PEK",
          "JFK",
          "2026-08-23T19:56:00+08:00",
          "2026-08-23T22:18:00-04:00"
        ]
      ],
      "flightNumbers": [
        "CA1524",
        "CA981"
      ],
      "airline": "Air China",
      "source": "Air China history screenshot supersedes spoken Hongqiao origin"
    }
  ]
};
