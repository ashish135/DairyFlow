# DairyFlow

A small dairy shop management app built with React, Express and MySQL.

I kept the first version focused on the day-to-day work: maintaining a product list, keeping customer details, recording orders and checking stock. It is deliberately small so it is easy to run locally and extend later.

## What it does

- Shows a quick summary of sales, products, customers and recent orders.
- Lets you add, edit and remove products.
- Keeps a basic customer directory.
- Creates orders with one or more products.
- Reduces stock when an order is placed and puts it back if the order is cancelled.
- Includes a few sample products and customers so the app is not empty on first run.

There is no login, online payment, invoicing or delivery scheduling in this version. It is intended for local development and as a starting point, not as a production system.

## Stack

- React 18 and Vite
- Node.js and Express
- MySQL 8
- Docker Compose

## Start it with Docker

You will need Docker Desktop, or Docker Engine with the Compose plugin.

From the project folder, run:

```bash
cp .env.example .env
docker compose up --build
```

The first start may take a little longer while Docker downloads the images and builds the frontend and API.

When the containers are ready, open:

- App: http://localhost:5173
- API health check: http://localhost:4000/api/health
- MySQL from your computer: `localhost:3307`

The database runs on port `3306` inside Docker and is exposed as `3307` on your machine. Its data is stored in the `mysql_data` volume, so it will still be there after you stop and restart the containers.

To stop the app:

```bash
docker compose down
```

To remove the database and start with a clean one next time:

```bash
docker compose down -v
```

Be aware that the second command deletes the database volume and all data stored in it.

## A few useful commands

```bash
# See logs from all containers
docker compose logs -f

# See only the API logs
docker compose logs -f api

# Rebuild after changing a Dockerfile or package file
docker compose up --build
```

## Run without Docker

You need Node.js 20 or later, npm and a local MySQL 8 server.

Create a database named `dairyflow`, then import these files:

- `server/src/db/schema.sql`
- `server/src/db/seed.sql`

For the API:

```bash
cd server
cp ../.env.example .env
npm install
npm run dev
```

For the frontend, open another terminal:

```bash
cd client
npm install
npm run dev
```

Vite forwards `/api` requests to the API at `http://localhost:4000`.

If your local MySQL setup uses different connection details, update the `DB_*` values in `server/.env`.

## Configuration

The root `.env.example` contains the settings used by Docker Compose.

| Setting | Default | Used for |
| --- | --- | --- |
| `MYSQL_DATABASE` | `dairyflow` | Database created by the MySQL container |
| `MYSQL_USER` | `dairy_user` | Application database user |
| `MYSQL_PASSWORD` | `dairy_password` | Application database password |
| `MYSQL_ROOT_PASSWORD` | `root_password` | MySQL root password |
| `DB_HOST` | `db` | Database hostname used by the API |
| `DB_PORT` | `3306` | MySQL port inside Docker |
| `DB_USER` | `dairy_user` | Database user used by the API |
| `DB_PASSWORD` | `dairy_password` | Database password used by the API |
| `DB_NAME` | `dairyflow` | Database name used by the API |
| `PORT` | `4000` | API port |

These are local development values. Change the passwords before using the project in any shared or public environment.

## API routes

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Checks that the API can reach MySQL |
| GET | `/api/dashboard` | Returns the dashboard figures and recent orders |
| GET, POST | `/api/products` | List products or add one |
| GET, PUT, DELETE | `/api/products/:id` | Read, edit or delete a product |
| GET, POST | `/api/customers` | List customers or add one |
| DELETE | `/api/customers/:id` | Delete a customer |
| GET, POST | `/api/orders` | List orders or create one |
| PATCH | `/api/orders/:id/status` | Change an order's status |

For example, add a product:

```bash
curl -X POST http://localhost:4000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Fresh Milk","category":"Milk","unit":"Litre","price":60,"stock_quantity":50}'
```

Create an order for an existing customer:

```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customer_id":1,"items":[{"product_id":1,"quantity":2}],"notes":"Morning delivery"}'
```

## Folder layout

```text
DairyFlow/
├── client/                 React application
│   └── src/
│       ├── api/             API helper
│       ├── components/      Shared interface components
│       └── pages/           Dashboard, products, customers and orders
├── server/                 Express application
│   └── src/
│       ├── config/          Environment settings
│       ├── db/              Connection, schema and sample data
│       ├── middleware/      Error handling
│       └── routes/          API endpoints
├── docker-compose.yml
└── .env.example
```

## Before using it for a real business

This version is intentionally basic. It does not have user accounts or permissions, and the API should not be exposed to the public internet as it is. A real deployment should add authentication, stronger input validation, backups, logging and tests.

For a dairy-specific next step, I would add milk collection records, farmer/supplier details, batch numbers and expiry dates. Those are better handled as separate features rather than squeezing them into the product and order tables.
