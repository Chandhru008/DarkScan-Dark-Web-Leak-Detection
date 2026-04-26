# DarkScan - Dark Web Leak Detection API

This is the backend API for the Dark Web Leak Detection system. It is built using Node.js, Express, and MongoDB, and is responsible for scanning, detecting, and managing data leaks across various sources on the dark web.

The API provides endpoints to run new scans, query historical scan data, fetch overall system statistics, and ingest new leak data.

## Features

* **Scan Engine**: Initiates leak detection scans across domains or emails.
* **Data Ingestion Pipeline**: Ingests and classifies new leaks (using Python data-ingestion scripts and the `/ingest` endpoint).
* **History & Results**: Retrieves results from previous scans and displays matched leaks.
* **Statistics Dashboard**: Fetches overall statistics such as total unique credentials, domains, emails, and severity breakdowns.

## Project Structure

* `src/` - Contains the main application entry points (`index.js`, `app.js`).
* `controllers/` - Route handlers for API endpoints (e.g., `scanController.js`, `healthController.js`).
* `routes/` - Express route definitions mapping URLs to controllers.
* `db/` - Mongoose models (`Scan`, `Leak`, `Credential`) and database connection setup.
* `services/` - Core business logic and external service integrations.
* `utils/` - Helper utilities such as logging.
* `data-ingestion.py` - A Python script for processing and ingesting external leak data.

## Environment Variables

Create a `.env` file in this directory with the following variables:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/leak_db
```

## API Endpoints

* `GET /health` - Returns the health status of the API and database.
* `POST /scan` - Initiates a new scan for leaks (accepts `query` and `type` such as domain/email).
* `GET /history` - Fetches historical scans performed by the system.
* `GET /results` - Retrieves detailed findings and leaks from a specific scan.
* `GET /stats` - Returns aggregated statistics (total credentials, unique domains, risk breakdown).
* `POST /ingest` - Ingests new leak content into the system.

## Running the API

1. Ensure MongoDB is running and the `.env` file is configured correctly.
2. Install dependencies:

   ```bash
   npm install
   ```
3. Start the development server:

   ```bash
   npm run dev
   ```

The server will run at:
http://localhost:3000 (or the configured PORT)
