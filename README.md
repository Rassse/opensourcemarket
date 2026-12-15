# Open Source Market Application

## Architecture

For the prototype application database(s) will run on local machine via Docker. 

For developing/debugging you can run the python app "as normal" via debugger, just run the compose file firs (see [Usage](#usage)).

## Usage

### Prerequisites
- Python installed
- Docker installed

### Running the docker

Run with (from the same location as the compose file)
docker compose up -d

Shut down with (from the same location as the compose file)
docker compose down -v

### Using the database via docker

When running you can simply use the db like normal. See database-service.py for an example.



!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!


# Open Courier Service (OCS) — Front-end

React + TypeScript + Tailwind CSS application for the OCS Data-Intensive Systems course project.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
npm run preview
```

## Implemented demo features

- Sign-in and registration screens (simulated)
- Delivery feed with seeded mock requests
- Search by pickup city and radius selector
- Filters for post type, category, city, price and date
- Create delivery request
- Accept a request (local status change)
- Profile settings
- Schematic map view
- Browser localStorage persistence

## Backend integration

All mock persistence is isolated in `src/services/deliveryService.ts`. Replace these implementations with REST API calls while retaining the exported service methods where possible.

Read [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md) before implementing endpoints. It documents the current front-end assumptions, suggested API endpoints, payloads, security considerations, concurrency requirements and unresolved design questions for the group.

## Important demo limitations

This is a front-end prototype, not a production-ready delivery platform. Authentication is not real, data is local to one browser, and the map uses placeholder coordinates. Do not use it to process real accounts, deliveries or personal information.
