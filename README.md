# Open Source Market Application

## Architecture

The application databases run in a docker container. Backend runs on python and fronend on node. See their corresponding tab for more information. The deliveries are actually saved in the database where as the user handling is only done as demo locally. 

## Open Courier Service (OCS) — Database

This runs all the databases. SQL scripts will create the databases and dummy data. 

### Prerequisites
- Docker

### Running the docker

Run with (from the same location as the compose file)
docker compose up -d

Shut down with (from the same location as the compose file)
docker compose down -v


## Open Courier Service (OCS) — Front-end

React + TypeScript + Tailwind CSS application for the OCS Data-Intensive Systems course project.

### Requirements

- Node.js 20.19+ or 22.12+
- npm

### Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

### Build

```bash
npm run build
npm run preview
```

### Implemented demo features

- Sign-in and registration screens (simulated)
- Delivery feed with seeded mock requests
- Search by pickup city and radius selector
- Filters for post type, category, city, price and date
- Create delivery request
- Accept a request (local status change)
- Profile settings
- Schematic map view
- Browser localStorage persistence

### Backend integration

The deliveries are fetched from the backend with REST.

### Important demo limitations

This is a front-end prototype, not a production-ready delivery platform. Authentication is not real, user data is local to one browser, and the map uses placeholder coordinates. Do not use it to process real accounts, deliveries or personal information.

## Open Courier Service (OCS) — Backend
Backend communicates with the database. It is exposed as REST api for the frontend.

### Requirements

- Python 3.11+
- (pip (the instructions are only for pip))  

### Install

First install python depedencies and run the docker container with
```
pip install -r requirements.txt
```

### Running the backend

To launch the backend run: 
```
python src/backend/app.py
```
