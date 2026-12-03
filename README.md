<div align="center">

# 🏠 Nyumbani Homes

### Property Management System

A full-stack web application that digitizes property operations, tenant management, and administrative workflows.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

</div>

---

> **Project status:** The production deployment is currently offline. The full source code is available here, and the project can be run locally with Docker by following the [Getting Started](#-getting-started) section.

## 📖 Overview

Many landlords and property managers still run their properties with notebooks, spreadsheets, and phone calls, which makes it hard to keep records accurate and see what needs attention.

**Nyumbani Homes** brings property operations into one system. I designed, built, and deployed it end to end as a solo project: database design, back-end services, front-end interface, containerization, and production deployment on a VPS.

The goal was a **production-ready foundation** for digitizing property operations through integrated workflows and infrastructure.

## ✨ Key Highlights

- 🧩 **Full-stack delivery:** Next.js and React front end, FastAPI back end, PostgreSQL database
- ⚡ **Redis** used alongside the API for fast data access
- 🗄️ **Versioned database schema** managed with Alembic migrations
- 🐳 **Fully containerized** with Docker for consistent local and production environments
- 🔒 **HTTPS by default** through the Caddy web server
- 🚀 **Deployed to a production Ubuntu VPS** with Git/GitHub version control

## 🧰 Tech Stack

| Layer | Technology |
|-------|------------|
| **Front end** | Next.js, React |
| **Back end** | Python, FastAPI (REST API) |
| **Database** | PostgreSQL |
| **Cache** | Redis |
| **Migrations** | Alembic |
| **Containers** | Docker |
| **Web server / HTTPS** | Caddy |
| **Hosting** | Ubuntu VPS |
| **Version control** | Git, GitHub |

## 🏗️ Architecture

```
              Browser
                 │
              HTTPS
                 │
          ┌──────▼──────┐
          │    Caddy    │   reverse proxy + automatic HTTPS
          └──┬───────┬──┘
             │       │
     ┌───────▼──┐  ┌─▼────────────┐
     │ Next.js  │─►│   FastAPI    │
     │ front end│  │   REST API   │
     └──────────┘  └──┬────────┬──┘
                      │        │
               ┌──────▼───┐  ┌─▼─────┐
               │PostgreSQL│  │ Redis │
               └──────────┘  └───────┘
```

- The **front end** (Next.js / React) provides the user interface and talks to the API.
- The **back end** (FastAPI) exposes REST endpoints and handles business logic.
- **PostgreSQL** is the system of record, with schema changes tracked by **Alembic**.
- **Caddy** fronts the services and serves everything over HTTPS.
- Each service runs in its own **Docker** container.

## 🚀 Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- [Git](https://git-scm.com/)

### Run locally

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Create your environment file and fill in the values
cp .env.example .env

# 3. Build and start the services
docker compose up --build

# 4. Apply the database migrations
docker compose exec backend alembic upgrade head
```

Once the services are running, the FastAPI interactive API documentation is available at `/docs` on the back-end service.

> Service names and ports depend on the `docker-compose.yml` in this repository.

## 🗃️ Database Migrations

The schema is versioned with Alembic.

```bash
# Create a migration after changing the models
alembic revision --autogenerate -m "describe the change"

# Apply all pending migrations
alembic upgrade head

# Roll back the last migration
alembic downgrade -1
```

## 🌐 Deployment

The system is deployed to a production **Ubuntu VPS**:

1. Install Docker and Docker Compose on the server.
2. Clone the repository and create the production `.env` file.
3. Point the domain's DNS record to the server.
4. Start the stack: `docker compose up -d --build`.
5. Run `alembic upgrade head` to apply migrations.
6. Caddy provisions and renews HTTPS certificates automatically.

## 🎓 What This Project Demonstrates

- Designing a relational database for real-world entities and evolving it safely with migrations
- Building a REST API with FastAPI and connecting it to a Next.js front end
- Containerizing a multi-service application with Docker
- Taking an application from local development to a secured production server

## 👩‍💻 Author

**Esther Wanza Mutua**
Full Stack Software Engineer · Nairobi, Kenya

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/esther-mutua-77551736a)
[![Portfolio](https://img.shields.io/badge/Portfolio-222222?style=flat&logo=githubpages&logoColor=white)](https://esther-pixel31.github.io/project/)
[![Email](https://img.shields.io/badge/Email-D14836?style=flat&logo=gmail&logoColor=white)](mailto:Estherwmmutua@gmail.com)

<!--
OPTIONAL: once you have screenshots, add a "Screenshots" section above "Tech Stack":

## 📸 Screenshots
![Dashboard](docs/screenshots/dashboard.png)
-->
