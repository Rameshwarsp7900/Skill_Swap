---
inclusion: always
---

# Technology Stack

## Frontend Web

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Shadcn/ui components
- **State Management**: Zustand
- **API Client**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod validation
- **Authentication**: NextAuth.js
- **Maps**: Google Maps API or Mapbox
- **Real-time**: Socket.io client

## Backend

- **Runtime**: Node.js 20 LTS
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL 15+
- **ORM**: Prisma
- **Authentication**: JWT + bcrypt
- **Real-time**: Socket.io
- **File Upload**: Multer + AWS S3
- **Email**: SendGrid or Nodemailer
- **Validation**: express-validator

## Mobile

- **Framework**: React Native with Expo
- **Navigation**: React Navigation 6
- **State**: Zustand (shared with web)
- **Maps**: React Native Maps
- **Camera**: Expo Camera
- **Notifications**: Expo Notifications

## Infrastructure

- **Database**: PostgreSQL (AWS RDS or Railway)
- **File Storage**: AWS S3
- **Frontend Hosting**: Vercel
- **Backend Hosting**: Railway or Render
- **CDN**: CloudFront or Cloudflare

## Design System

### Colors
- Primary: #6C5CE7 (Electric Purple)
- Secondary: #FF6B9D (Hot Pink)
- Accent: #00D4AA (Turquoise)
- Success: #00E096
- Warning: #FFB800
- Error: #FF5757
- Background: #F8F9FE
- Surface: #FFFFFF
- Text: #1A1A2E
- Text Secondary: #6B7280

### Typography
- Font: Inter (body) + Space Grotesk (headings)
- H1: 48px, bold
- H2: 36px, semibold
- H3: 24px, semibold
- Body: 16px, regular
- Small: 14px, regular

### Spacing
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px

### Border Radius
- sm: 8px, md: 12px, lg: 20px, full: 9999px

## Common Commands

### Development
```bash
# Install dependencies
npm install

# Run development server (web)
npm run dev

# Run development server (backend)
npm run dev:server

# Run mobile app
npm run start

# Database migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate
```

### Testing
```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run e2e tests
npm run test:e2e
```

### Build & Deploy
```bash
# Build for production (web)
npm run build

# Build mobile apps
npm run build:ios
npm run build:android

# Deploy to Vercel
vercel deploy

# Database migration (production)
npx prisma migrate deploy
```

### Database
```bash
# Open Prisma Studio
npx prisma studio

# Reset database
npx prisma migrate reset

# Seed database
npm run db:seed
```
