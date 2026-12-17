# Divya Traders — Architectural Porcelain & Digital Tile Showroom

A full-stack digital tile showroom built with **Next.js (App Router + TypeScript + Tailwind CSS + Three.js)** and **ASP.NET Core Web API (.NET 8 SDK / EF Core + SQLite)**.

> **Environment Note:** This project targets `net8.0` because .NET SDK `8.0.400` is installed on the current machine. Upgrading `<TargetFramework>` to `net10.0` requires installing the .NET 10 SDK.

---

## Project Structure

```text
divya-traders-showroom/
├── backend/
│   ├── DivyaTraders.sln
│   ├── DivyaTraders.Api/          # ASP.NET Core Web API, EF Core SQLite, 2FA Auth, Background Email Queue, PDF Catalog Generator
│   └── DivyaTraders.Tests/        # xUnit integration & security tests
└── frontend/
    ├── public/images/             # Divya Traders logo, architectural scenes, and seamless tile textures
    └── src/
        ├── app/                   # Public showroom pages + /admin console
        └── components/            # Navbar, Footer, HeroCarousel, RoomVisualizer360, Admin tabs
```

---

## Key Features Implemented

### Public Digital Showroom
- **Brand & Visual Identity**: Styled around the Divya Traders Navy (`#0E2D52`) & Gold (`#C59B38`) logo with `Cormorant Garamond` display typography and `Plus Jakarta Sans` UI copy.
- **Navigation Bar**: Home, Features, Surface, Collections (dynamic dropdown populated from DB), Resources (Warranty, Installation Guide, Product Catalog), About Us, Contact Us, plus a **Unified Search Box** querying active **Products** and **PACARD Services** (badged by type).
- **Home Page**: Auto-sliding Hero Carousel, Company Introduction, Animated Achievement Counters, Tile Features & Benefits, Surface Application Cards (`Floor`, `Wall`, `Garden`, `Terrace`), Featured Collections, Architects' Most Specified Tiles, and PACARD Services banner.
- **Product Detail Page**: Product name/SKU, image gallery, dimensions/thickness/carton coverage, colors/finishes, ISO technical specs, features, applications, **"Change Tile"** slide-over switcher, **"Category"** button, **"Request a Sample"**, **"Enquire About This Tile"**, **"Download Catalog"**, and automatic **360° Room Environment** (controlled per product by `show360View`).
- **Reusable 360° Room Visualizer (`Three.js`)**: Interactive 360° rotatable architectural scenes (`Living Room`, `Kitchen & Island`, `Spa Bathroom`, `Outdoor Terrace`, `Garden Courtyard`, `Master Bedroom`) with live tile texture & grout mapping, finish-aware specular reflections, and in-room tile swapping.
- **Digital PDF Catalogs**: `/api/catalogs/{id}/download` serves uploaded PDFs or dynamically generates a multi-page PDF 1.4 catalog from live database products and collections.

### Backend & Admin Panel (`/admin`)
- **2FA Authentication**: Email + PBKDF2 password verification followed by a mandatory 6-digit single-use OTP (5-minute expiry, 30s resend cooldown, rate limiting, 5-attempt lockout, and `AdminAuthAuditLogs` tracking).
  - Default seeded admin credentials:
    - **Email:** `admin@divyatraders.com`
    - **Password:** `DivyaAdmin@2026!`
  - When running locally without SMTP configured, the issued 6-digit OTP is printed to the backend console log (`[ADMIN 2FA OTP]`) and recorded in `EmailOutboxRecords`.
- **Dashboard Analytics**: KPI totals, 6-month inquiry/contact bar chart, inquiries-by-product chart, and top-inquired products table.
- **Dynamic CRUD & CMS**:
  - Categories (active/inactive, featured, deletion blocked with `409 Conflict` if products exist)
  - Products (soft delete, multipart image upload, category assignment, visibility & `show360View` toggles)
  - Product Inquiries & Contact Requests (`New` / `In Progress` / `Completed` or `Resolved` + admin notes)
  - Background Email Dispatch (`Channel<EmailJob>` + `EmailWorkerService`)
  - No-code CMS editors for Hero Banners, Achievements, Tile Features, Surfaces, Catalogs, PACARD Services, and page content blocks.

---

## Running Locally

### 1. Start the Backend API (port 5150)
```powershell
cd backend\DivyaTraders.Api
dotnet run
```
Swagger UI is available at `http://localhost:5150/swagger`.

### 2. Start the Frontend (port 3000)
```powershell
cd frontend
npm run dev
```
Open `http://localhost:3000` for the showroom and `http://localhost:3000/admin` for the Admin Console.

### 3. Run Backend Tests
```powershell
cd backend
dotnet test
```
