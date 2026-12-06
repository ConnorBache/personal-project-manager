# PPM: Personal Project Manager
Created by Connor Bache, Victor A. Bender

A personal sprint board.

| Path                  | What's in it                                                 |
|-----------------------|--------------------------------------------------------------|
| `docs/`               | Project description, design doc, schema spreadsheet          |
| `db/`                 | `schema.sql` (tables) and `queries/` (feature queries)       |
| `APILayer.js`         | Express routes                                               |
| `applicationLayer.js` | Validation and permission checks                             |
| `databaseLayer.js`    | MySQL connection and query execution                         |
| `server/`             | Backend helpers for validation, credentials, and board rows  |
| `client/`             | React + MUI frontend (Vite)                                  |

## Prerequisites

- [Node.js](https://nodejs.org) LTS
- [MySQL Community Server](https://dev.mysql.com/downloads/mysql/)

## Setup

Please refer to the User Manual located in `docs/` for a comprehensive guide on all features and an easier setup guide.

Start MySQL if it isn't already running:

| OS      | Command                                                   |
|---------|-----------------------------------------------------------|
| macOS   | `sudo /usr/local/mysql/support-files/mysql.server start`  |
| Windows | Runs as a service after install (`net start MySQL80` from an admin prompt otherwise) |
| Linux   | `sudo systemctl start mysql`                              |

Create the database and load the schema:

```sh
mysql -u root -p -e "CREATE DATABASE ppm;"
mysql -u root -p ppm -e "source db/schema.sql"
```

On Windows, if `mysql` isn't found, add MySQL's `bin` folder (e.g. `C:\Program Files\MySQL\MySQL Server 8.4\bin`) to your PATH.

Create a `.env` file in the project root with your MySQL login:

```dotenv
DB_USER=root
DB_PASSWORD=
```

`DB_HOST`, `DB_PORT`, and `DB_NAME` default to `127.0.0.1`, `3306`, and `ppm`. If the connection
fails with an RSA public key error, set `DB_SERVER_PUBLIC_KEY` to the path of the server's
`public_key.pem`.

## Running

```sh
npm install
node --env-file=.env -e "require('./APILayer').listen(3000)"
```

In another terminal:

```sh
cd client
npm install
npm run dev     # http://localhost:5173
```
