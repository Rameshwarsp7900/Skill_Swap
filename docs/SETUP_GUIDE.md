# SkillSwap Setup Guide

Complete guide to set up and run the SkillSwap platform locally.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20.x or higher
- **PostgreSQL** 15.x or higher
- **npm** or **yarn**
- **Git**

Optional:
- **Docker** (for containerized database)
- **AWS Account** (for S3 file storage)
- **Stripe Account** (for payment processing)
- **SendGrid Account** (for email sending)

## Step-by-Step Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/skillswap.git
cd skillswap
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# This will install dependencies for all workspaces
```

### 3. Database Setup

#### Option A: Local PostgreSQL

1. Install PostgreSQL if not already installed
2. Create a new database:

```bash
createdb skillswap
```

3. Create a database user (optional):

```sql
CREATE USER skillswap_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE skillswap TO skillswap_user;
```

#### Option B: Docker PostgreSQL

```bash
docker run --name skillswap-postgres \
  -e POSTGRES_DB=skillswap \
  -e POSTGRES_USER=skillswap_user \
  -e POSTGRES_PASSWORD=your_password \
  -p 5432:5432 \
  -d postgres:15
```

### 4. Environment Variables

#### Backend API (.env)

Create `apps/api/.env`:

```env
# Database
DATABASE_URL="postgresql://skillswap_user:your_password@localhost:5432/skillswap"

# Server
PORT=8080
NODE_ENV=development

# Authentication
JWT_SECRET="generate-a-random-32-character-string-here"
JWT_REFRESH_SECRET="generate-another-random-string-here"
JWT_EXPIRES_IN="7d"

# Frontend
FRONTEND_URL="http://localhost:3000"

# AWS S3 (Optional - for file uploads)
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_S3_BUCKET="skillswap-uploads"
AWS_REGION="us-east-1"

# Email (Optional - for notifications)
SENDGRID_API_KEY="your-sendgrid-api-key"
FROM_EMAIL="noreply@skillswap.com"

# Payment (Optional - for credit purchases)
STRIPE_SECRET_KEY="sk_test_your_stripe_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"

# Socket.io
SOCKET_SECRET="another-random-secret-string"
```

#### Web Frontend (.env.local)

Create `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_SOCKET_URL=http://localhost:8080
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET="generate-a-random-secret-for-nextauth"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-api-key"
```

### 5. Database Migration

```bash
cd packages/database
npx prisma generate
npx prisma migrate dev --name init
```

### 6. Seed Database (Optional)

Create sample data for development:

```bash
npx prisma db seed
```

### 7. Start Development Servers

Open three terminal windows:

#### Terminal 1: Backend API

```bash
cd apps/api
npm run dev
```

The API will start on `http://localhost:8080`

#### Terminal 2: Web Frontend

```bash
cd apps/web
npm run dev
```

The web app will start on `http://localhost:3000`

#### Terminal 3: Mobile App (Optional)

```bash
cd apps/mobile
npm start
```

## Verification

### Test the API

```bash
curl http://localhost:8080/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-11-15T..."
}
```

### Test the Web App

1. Open `http://localhost:3000` in your browser
2. You should see the landing page
3. Click "Sign Up Free" to create an account

## Common Issues

### Database Connection Error

**Error**: `Can't reach database server`

**Solution**:
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in .env file
- Ensure database exists: `psql -l`

### Port Already in Use

**Error**: `Port 8080 is already in use`

**Solution**:
- Change PORT in `apps/api/.env`
- Or kill the process using the port:
  ```bash
  # Windows
  netstat -ano | findstr :8080
  taskkill /PID <PID> /F
  
  # Mac/Linux
  lsof -ti:8080 | xargs kill -9
  ```

### Prisma Client Not Generated

**Error**: `Cannot find module '@prisma/client'`

**Solution**:
```bash
cd packages/database
npx prisma generate
```

### Module Not Found

**Error**: `Cannot find module '@skillswap/shared'`

**Solution**:
```bash
# From root directory
npm install
```

## Development Workflow

### Making Database Changes

1. Edit `packages/database/prisma/schema.prisma`
2. Create migration:
   ```bash
   cd packages/database
   npx prisma migrate dev --name your_migration_name
   ```
3. Generate Prisma Client:
   ```bash
   npx prisma generate
   ```

### Adding New API Endpoints

1. Create route file in `apps/api/src/routes/`
2. Add route to `apps/api/src/index.ts`
3. Test with curl or Postman

### Adding New Pages

1. Create page in `apps/web/app/`
2. Add navigation link if needed
3. Test in browser

## Testing

### Run Tests

```bash
# Unit tests
npm test

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage
```

### Manual Testing Checklist

- [ ] User registration
- [ ] User login
- [ ] Profile creation
- [ ] Skill search
- [ ] Session request
- [ ] Real-time messaging
- [ ] Credit transactions
- [ ] Review submission

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment instructions.

## Additional Resources

- [API Documentation](./API.md)
- [Database Schema](./DATABASE.md)
- [UI Components](./COMPONENTS.md)
- [Contributing Guide](../CONTRIBUTING.md)

## Getting Help

- Check [FAQ](./FAQ.md)
- Open an issue on GitHub
- Join our Discord community
- Email: dev@skillswap.com

---

**Happy coding! 🚀**
