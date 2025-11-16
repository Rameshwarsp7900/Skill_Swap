# MetaGPT Prompt for SkillSwap Platform

## Complete Project Specification for MetaGPT

```
I need you to build a complete full-stack web and mobile application called "SkillSwap" - a marketplace platform where users can exchange skills without money using a credit-based barter system.

## PROJECT OVERVIEW

### Core Concept
A platform where people teach skills they know in exchange for learning skills they want. Users earn credits by teaching and spend credits by learning. No real money is exchanged between users.

### Example Use Case
- Sarah (graphic designer) wants to learn guitar
- Mike (guitar teacher) wants to learn web design
- Sarah teaches Mike design for 2 hours = earns 2 credits
- Sarah uses those 2 credits to learn guitar from Mike
- Both learn without spending money

---

## TECHNICAL REQUIREMENTS

### Tech Stack

**Frontend Web:**
- Framework: Next.js 14+ with App Router
- Language: TypeScript
- Styling: Tailwind CSS + Shadcn/ui components
- State Management: Zustand
- API Client: TanStack Query (React Query)
- Forms: React Hook Form + Zod validation
- Authentication: NextAuth.js
- Maps: Google Maps API or Mapbox
- Real-time: Socket.io client

**Backend:**
- Runtime: Node.js 20 LTS
- Framework: Express.js with TypeScript
- Database: PostgreSQL 15+
- ORM: Prisma
- Authentication: JWT + bcrypt
- Real-time: Socket.io
- File Upload: Multer + AWS S3
- Email: SendGrid or Nodemailer
- Validation: express-validator

**Mobile Apps:**
- Framework: React Native with Expo
- Navigation: React Navigation 6
- State: Same as web (Zustand)
- Maps: React Native Maps
- Camera: Expo Camera
- Notifications: Expo Notifications

**Infrastructure:**
- Database: PostgreSQL (AWS RDS or Railway)
- File Storage: AWS S3
- Hosting: Vercel (frontend) + Railway/Render (backend)
- CDN: CloudFront or Cloudflare

---

## DATABASE SCHEMA

Create the following tables with proper relationships:

### Users Table
- id (UUID, primary key)
- email (unique, required)
- phone (unique, optional)
- password_hash (required)
- full_name (required)
- profile_image_url (optional)
- video_intro_url (optional)
- bio (text, optional)
- location_city, location_country (required)
- lat, lng (float, for geolocation)
- verification_status (enum: unverified, pending, verified, rejected)
- trust_score (integer, 0-100, default 50)
- credits_balance (integer, default 10)
- lifetime_earned, lifetime_spent (integer, default 0)
- response_time (integer, avg response time in minutes)
- is_active (boolean, default true)
- last_active_at (timestamp)
- created_at, updated_at (timestamps)

### Skills Table
- id (UUID, primary key)
- name (unique, required)
- slug (unique, required)
- category (required: Creative, Technical, Business, Languages, Lifestyle, Academic)
- subcategory (optional)
- description (text, optional)
- icon_url (optional)
- is_active (boolean, default true)
- created_at (timestamp)

### UserSkills Table (Junction table)
- id (UUID, primary key)
- user_id (foreign key to Users)
- skill_id (foreign key to Skills)
- skill_type (enum: OFFERING, SEEKING)
- proficiency_level (enum: BEGINNER, INTERMEDIATE, EXPERT)
- years_experience (integer, optional)
- portfolio_urls (array of strings)
- hourly_credits (integer, default 1)
- description (text, optional)
- is_verified (boolean, default false)
- created_at, updated_at (timestamps)

### Sessions Table
- id (UUID, primary key)
- teacher_id (foreign key to Users)
- learner_id (foreign key to Users)
- user_skill_id (foreign key to UserSkills)
- session_type (enum: IN_PERSON, REMOTE)
- status (enum: REQUESTED, ACCEPTED, IN_PROGRESS, COMPLETED, CANCELLED, DISPUTED)
- scheduled_at (timestamp, required)
- duration_hours (integer, required)
- location_name, location_lat, location_lng (optional, for in-person)
- remote_meeting_link (optional, for remote)
- credits_amount (integer, required)
- session_notes (text, optional)
- teacher_checked_in_at, learner_checked_in_at (timestamp, optional)
- teacher_checked_out_at, learner_checked_out_at (timestamp, optional)
- verification_photo_url (optional)
- completed_at, cancelled_at (timestamp, optional)
- cancellation_reason, dispute_reason (text, optional)
- created_at, updated_at (timestamps)

### Availability Table
- id (UUID, primary key)
- user_id (foreign key to Users)
- day_of_week (integer, 0-6, 0=Sunday)
- start_time, end_time (string, format "HH:MM")
- is_available (boolean, default true)
- created_at, updated_at (timestamps)

### Transactions Table
- id (UUID, primary key)
- session_id (foreign key to Sessions, optional)
- from_user_id (foreign key to Users, optional)
- to_user_id (foreign key to Users, required)
- credits_amount (integer, required)
- transaction_type (enum: SESSION_COMPLETE, ADMIN_GRANT, REFUND, PURCHASE, BONUS)
- status (string, default "completed")
- description (text, optional)
- created_at (timestamp)

### Messages Table
- id (UUID, primary key)
- sender_id (foreign key to Users)
- receiver_id (foreign key to Users)
- session_id (foreign key to Sessions, optional)
- message_text (text, required)
- message_type (enum: text, image, file)
- media_url (optional)
- read_at (timestamp, optional)
- created_at (timestamp)

### Reviews Table
- id (UUID, primary key)
- session_id (foreign key to Sessions, unique)
- reviewer_id (foreign key to Users)
- reviewee_id (foreign key to Users)
- overall_rating (integer, 1-5, required)
- teaching_quality_rating, communication_rating, punctuality_rating (integer, 1-5, optional)
- review_text (text, optional)
- is_flagged (boolean, default false)
- flag_reason (text, optional)
- created_at, updated_at (timestamps)

### Verification Table
- id (UUID, primary key)
- user_id (foreign key to Users, unique)
- id_document_url (optional)
- selfie_url (optional)
- verification_status (enum: PENDING, APPROVED, REJECTED)
- rejection_reason (text, optional)
- verified_at (timestamp, optional)
- verified_by_admin_id (string, optional)
- created_at, updated_at (timestamps)

### Reports Table
- id (UUID, primary key)
- reporter_id (foreign key to Users)
- reported_user_id (foreign key to Users)
- session_id (foreign key to Sessions, optional)
- reason (enum: INAPPROPRIATE, NO_SHOW, HARASSMENT, FRAUD, OTHER)
- description (text, required)
- status (enum: pending, investigating, resolved, dismissed)
- resolved_at (timestamp, optional)
- admin_notes (text, optional)
- created_at, updated_at (timestamps)

### BlockedUsers Table
- id (UUID, primary key)
- blocker_id (foreign key to Users)
- blocked_user_id (foreign key to Users)
- created_at (timestamp)

### Notifications Table
- id (UUID, primary key)
- user_id (foreign key to Users)
- notification_type (string: session_request, session_accepted, new_message, credits_received, etc.)
- title (string, required)
- body (string, required)
- data (JSON, optional, additional context)
- is_read (boolean, default false)
- read_at (timestamp, optional)
- created_at (timestamp)

### Badges Table
- id (UUID, primary key)
- name (unique, required)
- slug (unique, required)
- description (text, required)
- icon_url (required)
- criteria (JSON, required, e.g., {type: "sessions_count", value: 10})
- is_active (boolean, default true)
- created_at (timestamp)

### UserBadges Table
- id (UUID, primary key)
- user_id (foreign key to Users)
- badge_id (foreign key to Badges)
- earned_at (timestamp)

### Favorites Table
- id (UUID, primary key)
- user_id (foreign key to Users)
- favorite_user_id (foreign key to Users)
- created_at (timestamp)

### Streaks Table
- user_id (primary key, foreign key to Users)
- current_streak_days (integer, default 0)
- longest_streak_days (integer, default 0)
- last_activity_date (date, optional)
- updated_at (timestamp)

---

## API ENDPOINTS TO BUILD

### Authentication Endpoints
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/verify-email
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/refresh-token
GET    /api/auth/me
```

### User Endpoints
```
GET    /api/users/me
PUT    /api/users/me
GET    /api/users/:userId
POST   /api/users/upload-profile-image
POST   /api/users/upload-video-intro
PUT    /api/users/location
GET    /api/users/:userId/reviews
GET    /api/users/:userId/stats
GET    /api/users/:userId/badges
```

### Skills Endpoints
```
GET    /api/skills
GET    /api/skills/categories
GET    /api/skills/search?q=
POST   /api/user-skills
GET    /api/user-skills/my-skills
PUT    /api/user-skills/:id
DELETE /api/user-skills/:id
GET    /api/users/:userId/skills
```

### Discovery/Search Endpoints
```
GET    /api/discover/search
       Query params: q, category, lat, lng, radius, skill_level, page, limit
GET    /api/discover/nearby
       Query params: lat, lng, radius, page, limit
GET    /api/discover/recommendations
POST   /api/favorites/:userId
DELETE /api/favorites/:userId
GET    /api/favorites
```

### Session Endpoints
```
POST   /api/sessions
GET    /api/sessions/:sessionId
PUT    /api/sessions/:sessionId/accept
PUT    /api/sessions/:sessionId/decline
PUT    /api/sessions/:sessionId/reschedule
PUT    /api/sessions/:sessionId/cancel
POST   /api/sessions/:sessionId/checkin
POST   /api/sessions/:sessionId/checkout
POST   /api/sessions/:sessionId/complete
POST   /api/sessions/:sessionId/dispute
GET    /api/sessions/upcoming
GET    /api/sessions/past
GET    /api/sessions/requests
```

### Availability Endpoints
```
GET    /api/availability/:userId
POST   /api/availability
PUT    /api/availability/:id
DELETE /api/availability/:id
GET    /api/availability/my-availability
```

### Credits/Transactions Endpoints
```
GET    /api/credits/balance
GET    /api/credits/transactions
       Query params: type, page, limit
POST   /api/credits/purchase
GET    /api/credits/stats
```

### Messaging Endpoints
```
GET    /api/conversations
GET    /api/conversations/:userId/messages
       Query params: page, limit
POST   /api/messages
PUT    /api/messages/:messageId/read
POST   /api/messages/mark-all-read
```

### Reviews Endpoints
```
POST   /api/reviews
GET    /api/reviews/:reviewId
GET    /api/users/:userId/reviews
       Query params: page, limit
POST   /api/reviews/:reviewId/flag
```

### Notifications Endpoints
```
GET    /api/notifications
       Query params: unread_only, page, limit
PUT    /api/notifications/:id/read
PUT    /api/notifications/read-all
DELETE /api/notifications/:id
GET    /api/notification-preferences
PUT    /api/notification-preferences
```

### Verification Endpoints
```
POST   /api/verification/submit
       Body: { id_document, selfie }
GET    /api/verification/status
```

### Report & Safety Endpoints
```
POST   /api/reports
       Body: { reported_user_id, session_id?, reason, description }
POST   /api/block/:userId
DELETE /api/block/:userId
GET    /api/blocked-users
```

---

## CORE FEATURES TO IMPLEMENT

### 1. User Authentication & Onboarding
- Registration with email/password
- Email verification (send OTP)
- Login with JWT tokens
- Password reset functionality
- Profile creation wizard (5 steps):
  1. Basic info (name, location)
  2. Profile photo upload
  3. Add skills offering (min 1, max 10)
  4. Add skills seeking (min 1, max 10)
  5. Set availability schedule
- Tutorial overlay on first login

### 2. Profile Management
- View/edit profile
- Upload profile picture (compress to 500x500, max 1MB)
- Record/upload 30-second video introduction
- Add/edit bio (max 200 characters)
- Manage skills (add, edit, remove)
- Set location (city, country + lat/lng)
- Upload portfolio links per skill
- View own statistics:
  - Total sessions taught/learned
  - Average rating
  - Credits earned/spent
  - Response rate

### 3. Discovery & Search
- Search users by skill name
- Filter by:
  - Category (Creative, Technical, etc.)
  - Location (within X km/miles radius)
  - Skill level (Beginner, Intermediate, Expert)
  - Availability
  - Rating (4+ stars, 4.5+ stars)
- Sort by:
  - Distance (nearest first)
  - Rating (highest first)
  - Response time (fastest first)
  - Most recent activity
- Map view showing nearby users
- User cards showing:
  - Profile photo, name, location
  - Distance from you
  - Rating & review count
  - Skills offering (chips)
  - Skills seeking (chips)
  - "View Profile" and "Request Session" buttons

### 4. User Profile Page (Public View)
- Cover photo area with gradient overlay
- Large profile picture (circular)
- Name, location, join date
- Verification badges (email, ID, skills)
- Trust score indicator
- Stats: Rating, total sessions, response rate
- Video introduction (autoplay on hover, muted)
- Bio
- Skills offering section (cards with proficiency level)
- Skills seeking section
- Availability calendar
- Reviews section (paginated)
- Badges earned
- "Message" button
- "Request Session" button
- "Report User" option in menu

### 5. Session Request Flow
- Click "Request Session" → Modal opens
- Select skill from dropdown (user's offerings)
- Select date from calendar (only available dates clickable)
- Select time slot (show available slots in grid)
- Select duration (1-4 hours, credit cost shown)
- Choose session type:
  - In-person: Show location picker (Google Maps)
  - Remote: User adds video call link
- Add optional message (e.g., "I'm a complete beginner")
- Show credit cost calculation
- Show your current credit balance
- "Send Request" button (disabled if insufficient credits)
- Confirmation screen after sending

### 6. Session Management
- Dashboard showing:
  - Upcoming sessions (cards with countdown)
  - Pending requests (incoming and outgoing)
  - Past sessions
- Session detail page showing:
  - Other user's info
  - Skill, date, time, duration
  - Location (map if in-person) or meeting link
  - Session notes
  - Chat widget (messages related to this session)
  - Action buttons based on status:
    - Accept/Decline (for incoming requests)
    - Cancel (with cancellation policy warning)
    - Reschedule (suggest new times)
    - Check-in (becomes active 10 min before session)
    - Check-out (upload verification photo/video)
    - Complete (both must confirm)
    - Leave Review (after completion)

### 7. Check-in/Check-out System
- 10 minutes before session: Push notification + email
- Check-in button becomes active
- For in-person sessions:
  - Request location access
  - Verify both users within 200m of each other
  - Display verification code that other user must enter
  - Take photo of both people together
- For remote sessions:
  - Verify video call link was joined
  - Log meeting duration
- Check-out after session:
  - Upload verification photo/video (optional but recommended)
  - Confirm session duration
  - Session marked as completed when both check out
- Credits transfer automatically on completion

### 8. Credit System
- Display credit balance prominently (header)
- Transaction history page:
  - Filter by type (earned, spent, purchased, bonus)
  - Show date, amount, description
  - Export to CSV option
- Credit rules:
  - New users: 10 starter credits
  - 1 credit = 1 hour of teaching/learning
  - Credits earned by teaching
  - Credits spent by learning
  - Credits expire after 12 months (send reminder 30 days before)
  - Max balance: 50 credits (encourages spending)
- Purchase credits option:
  - $5 for 5 credits
  - $10 for 11 credits (10% bonus)
  - $20 for 24 credits (20% bonus)
  - Stripe payment integration
- Credit bonuses:
  - Complete 10 sessions: +2 bonus credits
  - Get 5-star review: +1 bonus credit
  - Refer a friend who completes session: +5 credits

### 9. Messaging System
- Real-time chat using Socket.io
- Conversations list showing:
  - Other user's photo and name
  - Last message preview
  - Timestamp
  - Unread badge
- Chat interface:
  - Message bubbles (different colors for sender/receiver)
  - Timestamps
  - Read receipts (✓✓)
  - Typing indicator ("Sarah is typing...")
  - Send text messages
  - Upload images (max 5MB, compress)
  - Send files (max 10MB, PDF/DOC only)
- Push notifications for new messages
- Mark as read when conversation opened

### 10. Reviews & Ratings
- After session completion, prompt both users to leave review
- Review form:
  - Overall rating (1-5 stars, required)
  - Category ratings (optional):
    - Teaching quality
    - Communication
    - Punctuality
  - Written review (optional, max 500 characters)
  - Submit button
- Review display:
  - Show average rating (e.g., 4.8/5.0)
  - Show rating distribution graph
  - List reviews with:
    - Reviewer name and photo
    - Date
    - Star rating
    - Review text
    - Skill that was taught
- "Flag review" option for inappropriate content

### 11. Verification System
- Level 1: Email verification (required to browse)
  - Send OTP to email
  - User enters 6-digit code
- Level 2: ID verification (required to teach)
  - Upload government ID (front and back)
  - Take selfie
  - Submit for review
  - Admin reviews (manual or use service like Onfido)
  - Turnaround: 2-24 hours
- Level 3: Skill verification (optional, boosts visibility)
  - Submit portfolio (images, links, documents)
  - Write description of experience
  - Pay $10 one-time fee (or use 10 credits)
  - Expert reviewer checks portfolio
  - If approved, skill marked as "Verified" with badge
  - Verified users appear higher in search results

### 12. Trust & Safety
- Report user functionality:
  - Reasons: Inappropriate behavior, No-show, Harassment, Fraud, Other
  - Description required (min 50 characters)
  - Attach evidence (screenshots, photos)
  - Submit to admin for review
- Block user:
  - Blocked users can't see your profile
  - Can't send messages or session requests
  - Easily unblock from settings
- Safety tips modal before first session:
  - Meet in public places
  - Tell someone where you're going
  - Don't share personal info too quickly
  - Trust your instincts
  - Report suspicious behavior
- Community guidelines acceptance (required on signup)
- Admin moderation panel:
  - View all reports
  - Review verifications
  - Suspend/ban users
  - Refund credits if fraud confirmed

### 13. Notifications
- Push notifications (mobile) and in-app notifications for:
  - New session request received
  - Session request accepted/declined
  - Session reminder (1 hour before)
  - Session check-in reminder (10 min before)
  - New message received
  - Credits received
  - Review received
  - Verification status update
  - Credits expiring soon (30 days before)
- Notification preferences page:
  - Toggle notifications on/off per type
  - Choose delivery method (push, email, SMS)
- Notification center:
  - List all notifications
  - Mark as read
  - Delete
  - Filter by type

### 14. Gamification & Engagement
- Achievement badges:
  - First Session Completed
  - 10 Sessions Taught
  - 50 Hours Learned
  - 5-Star Teacher (10+ reviews, 5.0 avg)
  - Community Helper (helped 20+ people)
  - Verified Expert (5+ skills verified)
  - 30-Day Streak
- Badge display on profile
- Badge unlock animations
- Leaderboards (optional):
  - Top teachers this month
  - Top learners this month
  - Most helpful (highest ratings)
- Streak tracking:
  - Track consecutive days with activity
  - Show streak flame icon
  - Milestone rewards (7 days: +2 credits, 30 days: +5 credits)

### 15. Availability Management
- Weekly schedule grid:
  - 7 columns (days of week)
  - Time slots from 6 AM to 10 PM
  - Click to toggle availability
  - Different colors for available/unavailable
- Quick presets:
  - "Weekday mornings"
  - "Weekday evenings"
  - "Weekends only"
  - "Flexible (any time)"
- Save changes
- Calendar view showing:
  - Available time slots (green)
  - Booked sessions (red)
  - Blocked time (gray)

---

## UI/UX DESIGN REQUIREMENTS

### Design System

**Colors:**
```
Primary: #6C5CE7 (Electric Purple)
Secondary: #FF6B9D (Hot Pink)
Accent: #00D4AA (Turquoise)
Success: #00E096
Warning: #FFB800
Error: #FF5757
Background: #F8F9FE (Light purple tint)
Surface: #FFFFFF
Text: #1A1A2E (Almost black)
Text Secondary: #6B7280
Border: #E5E7EB
```

**Typography:**
```
Font: Inter (body) + Space Grotesk (headings)
H1: 48px / 3rem, bold
H2: 36px / 2.25rem, semibold
H3: 24px / 1.5rem, semibold
Body: 16px / 1rem, regular
Small: 14px / 0.875rem, regular
```

**Spacing:**
```
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
2xl: 48px
```

**Border Radius:**
```
sm: 8px (inputs, small buttons)
md: 12px (cards, buttons)
lg: 20px (large cards, modals)
full: 9999px (circular elements)
```

**Shadows:**
```
sm: 0 2px 8px rgba(0, 0, 0, 0.06)
md: 0 4px 16px rgba(0, 0, 0, 0.08)
lg: 0 8px 24px rgba(0, 0, 0, 0.12)
xl: 0 16px 48px rgba(0, 0, 0, 0.16)
```

### Key Pages Layout

**1. Landing Page:**
```
Header: Logo (left), Nav links (center), Login/Sign Up (right)

Hero Section:
- Large heading: "Learn Anything, Teach Anything"
- Subheading: "No Money Needed"
- Search bar: "What skill do you want to learn?" (with autocomplete)
- Animated illustration showing skill exchange
- Trust indicators: "10,000+ users" "50,000+ sessions" "Verified & Safe"

How It Works (3 steps):
- Step 1: "Share Your Skills" (icon + description)
- Step 2: "Find Someone to Learn From" (icon + description)
- Step 3: "Exchange & Learn" (icon + description)

Popular Skills (grid of skill cards):
- 8-12 skill cards with icons, names, "X people offering"

Testimonials (carousel):
- User photos, quotes, names, skills exchanged

CTA Section:
- "Ready to Start Learning?"
- "Sign Up Free" button

Footer:
- Links, social media, copyright
```

**2. Dashboard (After Login):**
```
Sidebar (collapsible on mobile):
- Dashboard (icon + label)
- Discover
- My Sessions
- Messages (with unread count)
- Profile
- Credits
- Settings

Main Content:
Top Bar:
- Search input
- Notifications icon (with unread badge)
- Credits balance badge
- User avatar dropdown

Content Area:
- Welcome message: "Welcome back, [Name]!"
- Credit balance card (large, prominent)
  - Current balance
  - Quick action: "Find Skills" "Buy Credits"
- Upcoming Sessions card
  - List of next 3 sessions
  - Countdown timer
  - Quick actions: Message, Check-in
- Session Requests card
  - Incoming requests (need action)
  - "Accept" "Decline" buttons
- Activity Feed
  - Recent reviews received
  - New messages
  - Credits earned
```

**3. Discovery/Search Page:**
```
Layout: Sidebar (filters) + Main (results)

Filters Sidebar:
- Search input
- Category dropdown (with icons)
- Location radius slider (1km - 50km)
- Skill level checkboxes
- Rating filter
- Availability toggle
- "Apply Filters" button
- "Clear All" link

Results Area:
- View toggle: Grid / List / Map
- Sort dropdown: Distance, Rating, Response Time
- Results count: "245 users found"
- User cards grid (3 columns):
  - Profile photo (circular)
  - Name, location, distance
  - Star rating + review count
  - Skills offering (3 chips max, "+2 more")
  - Skills seeking (3 chips max)
  - Quick actions: "View Profile" "Request Session"
- Pagination at bottom

Map View:
- Full-width map with user markers
- Click marker → popup with user info
- "View Profile" button in popup
```

**4. User Profile Page:**
```
Header:
- Cover photo area (blurred gradient)
- Large profile photo (circular, overlapping cover)
- Name + verification badges
- Location + join date
- Stats row: Rating (4.8 ⭐) | 42 Sessions | 95% Response
- Action buttons: "Message" "Request Session" "•••" (report)

Video Introduction:
- Embedded player (16:9 aspect ratio)
- Play on hover (muted), full sound on click

About Section:
- Bio text
- "Show more" if bio > 200 chars

Skills Offering:
- Grid of skill cards
  - Skill icon + name
  - Proficiency level badge
  - Years experience
  - "Verified" badge if applicable
  - Portfolio button (if portfolio added)

Skills Seeking:
- Similar grid layout

Availability:
- Calendar view showing available days/times
- "See full schedule" button

Reviews:
- Average rating with star breakdown graph
- List of reviews:
  - Reviewer photo + name
  - Stars + date
  - Review text
  - Skill that was taught
- "Load more" button

Badges:
- Grid of earned badges (with tooltips)
```

**5. Session Request Modal:**
```
Large modal (slide up from bottom on mobile):
- Close X button (top right)
- Header: "Request a session with [Name]"
- Progress indicator (4 steps)

Step 1: Choose Skill
- Dropdown showing user's skills
- Display: Skill name + proficiency + hourly credits

Step 2: Pick Date & Time
- Calendar widget
  - Available dates highlighted green
  - Unavailable grayed out
  - Today outlined
- Time slots grid (2-hour blocks)
  - Available slots clickable
  - Booked slots disabled

Step 3: Session Details
- Duration selector
  - Radio buttons: 1h, 2h, 3h, 4h
  - Credits cost shown per option
- Session type toggle
  - In-Person / Remote
- If In-Person:
  - Location input with map picker
  - "Suggest public place" button
- If Remote:
  - Info: "You'll add meeting link after acceptance"
- Session notes textarea (optional)
  - Placeholder: "Tell [Name] about your goals..."

Step 4: Confirm
- Summary card:
  - User photo + name
  - Skill
  - Date, time, duration
  - Location or "Remote"
  - Total cost: X credits
- Your balance: Y credits
- Warning if balance low
- "Send Request" button (primary)
- "Go Back" button (secondary)
```

**6. Session Detail Page:**
```
Two-column layout (stack on mobile):

Left Column (60%):
- Session info card
  - Status badge (Requested, Accepted, etc.)
  - Skill name + icon
  - Date, time, duration
  - Location (with map if in-person)
  - Meeting link (if remote, shown after acceptance)
  - Session notes
- Timeline (vertical):
  - Request sent: ✓
  - Accepted: ✓ or ⏳
  - Check-in: ⏳
  - Session complete: ⏳
  - Review left: ⏳
- Action buttons (based on status):
  - "Accept" "Decline" (green/red)
  - "Cancel" (with policy warning)
  - "Reschedule" (suggest new time)
  - "Check-in" (10 min before session)
  - "Check-out" (upload verification)
  - "Mark Complete"
  - "Leave Review"

Right Column (40%):
- User card
  - Photo, name, rating
  - "View Full Profile" link
  - "Message" button
- Chat widget
  - Messages related to this session
  - Send message input
- Cancellation policy info
  - Free: 24hrs before
  - 1 credit penalty: <24hrs
  - Full penalty: No-show
```

**7. Messaging Page:**
```
Two-column layout:

Left Column (30%):
- Search conversations input
- Conversations list:
  - User photo (with online indicator)
  - Name
  - Last message preview (truncated)
  - Timestamp
  - Unread badge (if unread)
- Active conversation highlighted

Right Column (70%):
- Chat header:
  - User photo + name
  - Online status
  - "View Profile" link
  - "•••" menu (mute, block, report)
- Messages area:
  - Scrollable message list
  - Message bubbles (different colors)
  - Timestamps (only on hover or every 5 mins)
  - Read receipts (✓✓)
  - "Typing..." indicator
  - Date separators
- Input area:
  - Text input (expandable)
  - Attach button (image/file upload)
  - Send button (primary color)
  - File preview (if attached)
```

**8. Credits Page:**
```
Header:
- Large credit balance display
  - Current balance (big number)
  - Lifetime earned / spent

Stats Cards Row:
- This Month Earned
- This Month Spent
- Average Per Session

Purchase Credits Section:
- "Need more credits?"
- 3 pricing cards:
  - 5 credits - $5
  - 11 credits - $10 (Save 10%)
  - 24 credits - $20 (Save 20%)
- "Buy Now" buttons
- Stripe payment integration

Transaction History:
- Filter tabs: All, Earned, Spent, Purchased, Bonus
- Date range picker
- Transaction list table:
  - Date
  - Type (with icon)
  - Description
  - Amount (+/- credits)
  - Balance after
- Pagination
- "Export CSV" button
```

**9. Settings Page:**
```
Tabbed interface:

Account Tab:
- Edit profile (name, email, phone)
- Change password
- Delete account (with warning)

Notifications Tab:
- Toggle switches for each notification type:
  - Session requests
  - Session reminders
  - New messages
  - Credits received
  - Reviews
- Delivery method per type:
  - Push notification (toggle)
  - Email (toggle)
  - SMS (toggle, if phone added)

Privacy Tab:
- Profile visibility (Public / Private)
- Show location (Exact / City only)
- Who can message me (Anyone / Only matched users)
- Who can see my reviews (Everyone / Only verified users)

Verification Tab:
- Email verification status
- ID verification:
  - Upload ID document
  - Take selfie
  - Submit for review
  - Status indicator
- Skill verifications list

Blocked Users Tab:
- List of blocked users
- Unblock button per user
```

### Animations & Interactions

**Micro-interactions:**
- Button hover: Lift 2px + increase shadow
- Card hover: Lift 4px + increase shadow
- Input focus: Border color change + glow effect
- Toggle switch: Smooth slide animation
- Dropdown: Fade in + slide down
- Modal: Fade background + slide up modal
- Toast notifications: Slide in from top-right

**Loading States:**
- Skeleton screens (not spinners) for:
  - User cards
  - Profile sections
  - Message list
- Button loading: Replace text with spinner
- Page transitions: Fade between routes

**Success States:**
- Checkmark animation (circle fills, check draws)
- Confetti on badge unlock
- Credit animation (number counts up)

**Error States:**
- Shake animation on invalid input
- Red border + error message below field
- Error toast (auto-dismiss after 5 seconds)

---

## FUNCTIONAL REQUIREMENTS

### Business Logic

**Credit System Rules:**
1. New users get 10 starter credits automatically
2. Cannot book session if insufficient credits
3. Credits locked when session booked
4. Credits released if session cancelled >24hrs before
5. 1 credit penalty if cancelled <24hrs
6. Full credits forfeited on no-show (3 no-shows = temp ban)
7. Credits transfer only after both parties confirm completion
8. Disputed sessions hold credits until admin resolves
9. Credits expire after 12 months (warning 30 days before)
10. Cannot accumulate more than 50 credits (encourages spending)
11. Bonus credits:
    - 10 sessions completed: +2 credits
    - 5-star review received: +1 credit
    - Referral completes first session: +5 credits to both

**Session Status Flow:**
```
REQUESTED → (teacher accepts) → ACCEPTED
         → (teacher declines) → CANCELLED

ACCEPTED → (time arrives) → IN_PROGRESS (after both check-in)
        → (cancelled before) → CANCELLED

IN_PROGRESS → (both check-out) → COMPLETED
           → (dispute raised) → DISPUTED

COMPLETED → (both leave review) → REVIEWED
```

**Matching Algorithm (for recommendations):**
1. Find users offering skills I'm seeking
2. Find users seeking skills I'm offering (mutual benefit = priority)
3. Calculate distance (if location matters)
4. Check availability overlap
5. Consider trust scores and ratings
6. Filter out blocked users
7. Return ranked list (top 20)

**Search Ranking:**
1. Exact skill match: +100 points
2. Verified skill: +50 points
3. Rating 5.0: +40 points, 4.5+: +30, 4.0+: +20
4. Distance: -1 point per km
5. Response time: Fast (<1hr): +20, Medium (<6hr): +10
6. Recent activity (active today): +15 points
7. Sort by total score descending

**Trust Score Calculation:**
```
Base score: 50 points

Positive factors:
- Email verified: +5
- ID verified: +15
- Phone verified: +5
- Complete profile (all fields): +5
- 5-star review received: +2
- Session completed: +1
- Quick response (<1 hour): +1

Negative factors:
- Late cancellation: -5
- No-show: -10
- Bad review (1-2 stars): -5
- Report filed against: -10
- Dispute raised: -3

Min score: 0, Max score: 100
```

**Verification Review Process:**
1. User submits ID + selfie
2. Status changes to PENDING
3. Admin reviews within 24 hours:
   - Check ID is valid government ID
   - Check face matches selfie
   - Check name matches registration
4. If approved: Status = VERIFIED, user can now teach
5. If rejected: Status = REJECTED, reason provided, can resubmit

**Fraud Detection Patterns:**
- Multiple sessions with same user in short time (possible collusion)
- Session duration too short (completed in <50% of scheduled time)
- Same IP address for multiple accounts
- GPS location doesn't match for in-person sessions
- Rapid credit accumulation without teaching
- Profile photos match across accounts
- Report if pattern detected, flag for admin review

---

## SECURITY REQUIREMENTS

1. **Authentication:**
   - JWT tokens with 7-day expiry
   - Refresh tokens for extending sessions
   - Password must be 8+ characters, 1 uppercase, 1 number
   - Hash passwords with bcrypt (10 rounds)
   - Rate limit login attempts: 5 attempts per 15 minutes
   - Account lockout after 10 failed attempts

2. **Authorization:**
   - Protected routes require valid JWT
   - Users can only edit their own data
   - Admin routes require admin role check
   - Rate limit API calls: 100 requests per 15 minutes per user

3. **Data Validation:**
   - Validate all inputs server-side (never trust client)
   - Sanitize user-generated content (prevent XSS)
   - Use prepared statements (prevent SQL injection)
   - Validate file uploads:
     - Images: JPEG/PNG only, max 5MB
     - Documents: PDF/DOC only, max 10MB
     - Scan files for malware

4. **Privacy:**
   - Encrypt sensitive data at rest (IDs, documents)
   - Use HTTPS everywhere (SSL certificate)
   - Don't expose full email/phone in API responses
   - Delete verification documents after 90 days
   - GDPR compliance:
     - Allow users to export their data
     - Allow users to delete account
     - Clear data retention policy

5. **Payment Security:**
   - Never store credit card numbers
   - Use Stripe for payment processing
   - Webhook signature verification
   - Idempotency keys for transactions

---

## PERFORMANCE REQUIREMENTS

1. **Page Load Time:**
   - Initial page load: <2 seconds
   - Subsequent navigation: <500ms
   - Time to interactive: <3 seconds

2. **API Response Time:**
   - GET requests: <200ms (p95)
   - POST requests: <500ms (p95)
   - Search queries: <300ms (p95)

3. **Database Optimization:**
   - Index frequently queried columns
   - Use connection pooling (max 20 connections)
   - Implement query result caching (Redis)
   - Paginate large result sets (max 50 items per page)

4. **Image Optimization:**
   - Compress images on upload (80% quality)
   - Use WebP format where supported
   - Lazy load images below fold
   - Use Next.js Image component for optimization

5. **Code Splitting:**
   - Lazy load heavy components (map, video player)
   - Split by route (separate bundles per page)
   - Vendor bundle separate from app bundle

6. **Caching Strategy:**
   - Static assets: Cache for 1 year
   - API responses: Cache for 5-60 seconds (based on volatility)
   - User profiles: Cache for 5 minutes
   - Skills list: Cache for 1 day

---

## MOBILE APP REQUIREMENTS

### React Native Specific Features

**Native Features to Implement:**

1. **Camera Access:**
   - Use Expo Camera for photos/videos
   - Compress images before upload
   - Preview before submitting

2. **Location Services:**
   - Request permission with clear explanation
   - Get current location for search
   - Background location for check-in verification
   - Geofencing for session reminders

3. **Push Notifications:**
   - Expo Notifications setup
   - Request permission on first launch
   - Handle notification tap (deep linking)
   - Badge count on app icon

4. **Biometric Authentication:**
   - Face ID / Touch ID support
   - Option to enable in settings
   - Fallback to PIN/password

5. **Offline Support:**
   - Cache last viewed profiles
   - Queue messages when offline
   - Show offline indicator
   - Sync when back online

6. **Deep Linking:**
   - Profile links: skillswap://user/[userId]
   - Session links: skillswap://session/[sessionId]
   - Share profile feature

**Mobile Navigation:**
- Bottom tab navigation (5 tabs):
  - Home (discover)
  - Search
  - Sessions
  - Messages (with badge)
  - Profile
- Stack navigation within each tab
- Header with back button on detail pages

**Mobile-Specific UI:**
- Bottom sheets for modals
- Swipe gestures:
  - Swipe left on conversation → Delete
  - Swipe right on notification → Mark read
  - Pull to refresh on lists
- Native date/time pickers
- Native select dropdowns
- Haptic feedback on important actions

---

## TESTING REQUIREMENTS

### Unit Tests
Write tests for:
- Authentication logic (login, register, JWT)
- Credit calculations
- Trust score calculations
- Validation functions
- Date/time utilities

### Integration Tests
Test:
- API endpoints (all CRUD operations)
- Database operations
- File upload/download
- Email sending
- Payment processing

### E2E Tests (Critical Flows)
Test complete user journeys:
1. User registration → Profile setup → First search
2. Search user → View profile → Request session → Session accepted
3. Session reminder → Check-in → Check-out → Complete → Leave review
4. Send message → Receive reply → Mark as read
5. Purchase credits → Complete payment → Balance updated

### Load Testing
Simulate:
- 1000 concurrent users browsing
- 100 simultaneous session bookings
- 500 real-time messages per second

---

## DEPLOYMENT INSTRUCTIONS

### Environment Variables

Create `.env` file with:

```bash
# Database
DATABASE_URL="postgresql://user:pass@host:5432/skillswap"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-key"

# Frontend URLs
FRONTEND_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:8080"

# File Storage (AWS S3)
AWS_ACCESS_KEY_ID="your-aws-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret"
AWS_S3_BUCKET="skillswap-uploads"
AWS_REGION="us-east-1"

# Email (SendGrid)
SENDGRID_API_KEY="your-sendgrid-key"
FROM_EMAIL="noreply@skillswap.com"

# Payment (Stripe)
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Maps
GOOGLE_MAPS_API_KEY="your-google-maps-key"
# OR
MAPBOX_ACCESS_TOKEN="your-mapbox-token"

# Socket.io
SOCKET_SECRET="your-socket-secret"

# OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
FACEBOOK_APP_ID="your-facebook-app-id"
FACEBOOK_APP_SECRET="your-facebook-app-secret"

# Monitoring (Optional)
SENTRY_DSN="your-sentry-dsn"
```

### Deployment Steps

**Database Setup:**
```bash
# Create PostgreSQL database
createdb skillswap

# Run migrations
npx prisma migrate deploy

# Seed database
npx prisma db seed
```

**Backend Deployment (Railway):**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link project
railway link

# Deploy
railway up

# Set environment variables in Railway dashboard
```

**Frontend Deployment (Vercel):**
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Set environment variables in Vercel dashboard
```

**Mobile App Deployment:**
```bash
# Build iOS
eas build --platform ios

# Build Android
eas build --platform android

# Submit to App Store
eas submit --platform ios

# Submit to Play Store
eas submit --platform android
```

---

## SUCCESS METRICS TO TRACK

### User Metrics
- Total registered users
- Daily Active Users (DAU)
- Monthly Active Users (MAU)
- DAU/MAU ratio (target: >20%)
- User retention:
  - Day 1: >40%
  - Day 7: >20%
  - Day 30: >10%

### Engagement Metrics
- Average sessions per user per month (target: 2+)
- Session completion rate (target: >70%)
- Time to first session (target: <7 days)
- Messages sent per user per week
- Average session rating (target: >4.5)

### Business Metrics
- Liquidity rate: % of requests that get accepted (target: >60%)
- Credit velocity: How fast credits circulate
- Revenue (if monetized):
  - Credit purchases
  - Premium subscriptions
  - Verification fees
- Customer Acquisition Cost (CAC)
- Lifetime Value (LTV)
- LTV/CAC ratio (target: >3)

### Quality Metrics
- Average response time to requests (target: <6 hours)
- No-show rate (target: <10%)
- Dispute rate (target: <2%)
- Report rate (target: <1%)
- Verification approval rate
- Average trust score

---

## ANALYTICS TO IMPLEMENT

Use Mixpanel or Amplitude to track:

**User Events:**
- User signed up
- Profile completed
- Skill added
- Search performed (track search terms)
- User profile viewed
- Session requested
- Session accepted/declined
- Session completed
- Message sent
- Review left
- Credits purchased
- Badge earned

**Properties to Track:**
- User ID
- User type (teacher/learner/both)
- Location (city, country)
- Skills offered count
- Skills seeking count
- Trust score
- Verification status
- Session count
- Credit balance
- Days since signup

**Funnels to Monitor:**
1. Signup → Profile complete → First search → First request → First session
2. Search → Profile view → Request → Accept → Complete → Review
3. Landing page → Signup → Email verify → Profile complete

---

## ACCESSIBILITY REQUIREMENTS (WCAG 2.1 AA)

1. **Color Contrast:**
   - Text: Minimum 4.5:1 contrast ratio
   - Large text (18pt+): Minimum 3:1
   - Test with tools: Contrast Checker, axe DevTools

2. **Keyboard Navigation:**
   - All interactive elements keyboard accessible
   - Visible focus indicators
   - Tab order logical
   - Skip to main content link
   - Escape key closes modals

3. **Screen Reader Support:**
   - Semantic HTML (header, nav, main, footer)
   - ARIA labels on all buttons/links
   - ARIA live regions for dynamic content
   - Alt text on all images
   - Form labels properly associated

4. **Forms:**
   - Clear error messages
   - Error summary at top of form
   - Required fields marked
   - Autocomplete attributes
   - Input types (email, tel, number)

5. **Testing:**
   - Test with screen readers (NVDA, JAWS)
   - Test keyboard-only navigation
   - Run automated tests (axe, Lighthouse)

---

## ERROR HANDLING

### User-Facing Errors

**Validation Errors:**
- Show inline below field
- Red border on field
- Clear, actionable message
- Example: "Password must be at least 8 characters"

**API Errors:**
- Toast notification (auto-dismiss)
- Example: "Failed to save changes. Please try again."
- Retry button if applicable

**Network Errors:**
- Offline indicator
- Queue actions for when back online
- Example: "You're offline. Messages will send when connected."

**Payment Errors:**
- Clear explanation
- Support contact info
- Don't expose technical details

**Server Errors (500):**
- Friendly message: "Something went wrong"
- Error ID for support
- "Try again" button
- Automatically report to Sentry

### Error Logging

Log to console and Sentry:
- Error message
- Stack trace
- User ID (if authenticated)
- Request details
- Timestamp
- Browser/device info

---

## LOCALIZATION (FUTURE)

Prepare for internationalization:

**Phase 1 Languages:**
- English (default)
- Spanish
- French
- German
- Portuguese

**What to Translate:**
- All UI text
- Email templates
- Push notifications
- Error messages
- Help documentation

**What NOT to Translate:**
- User-generated content (bios, messages, reviews)
- Skill names (keep English for consistency)

**Implementation:**
- Use i18next library
- Store translations in JSON files
- Detect browser language
- Allow manual language selection in settings
- Format dates/times/currencies per locale

---

## DOCUMENTATION TO GENERATE

1. **README.md:** Setup instructions, tech stack, commands
2. **API Documentation:** Swagger/OpenAPI specification
3. **Database Schema Diagram:** ERD showing all tables and relationships
4. **Architecture Diagram:** System components and data flow
5. **User Guide:** How to use the platform
6. **Admin Guide:** How to moderate and manage
7. **Troubleshooting Guide:** Common issues and solutions
8. **Contributing Guide:** For open-source contributors (if applicable)

---

## FINAL NOTES FOR METAGPT

### Development Priorities

**Phase 1 (MVP - 8-10 weeks):**
1. User authentication and profiles
2. Skills system (add/search skills)
3. Basic discovery (search users by skill)
4. Session request/accept flow
5. Credit system (earn/spend, no purchases yet)
6. Basic messaging
7. Check-in/check-out (manual verification)
8. Reviews and ratings

**Phase 2 (Enhancement - 6-8 weeks):**
9. Advanced search (location, filters)
10. Automated verification (photo/video upload)
11. Real-time messaging with Socket.io
12. Push notifications
13. Availability calendar
14. Credit purchase with Stripe
15. Mobile apps (React Native)

**Phase 3 (Growth - 4-6 weeks):**
16. Gamification (badges, streaks)
17. Advanced safety features (reports, blocks)
18. Admin moderation panel
19. Analytics dashboard
20. Performance optimizations
21. A/B testing framework

### Code Quality Standards

- **TypeScript:** Strict mode enabled, no `any` types
- **Linting:** ESLint + Prettier
- **Testing:** Jest + React Testing Library
- **Git Commits:** Conventional commits (feat:, fix:, docs:)
- **Code Review:** All PRs reviewed before merge
- **Documentation:** JSDoc comments on all functions

### Performance Targets

- Lighthouse Score: 90+ (Performance, Accessibility, Best Practices, SEO)
- First Contentful Paint: <1.8s
- Time to Interactive: <3.9s
- API Response Time (p95): <500ms
- Database Query Time (p95): <100ms

### Browser Support

- Chrome (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Edge (last 2 versions)
- Mobile: iOS 13+, Android 10+

---

## COMMAND TO METAGPT

Please build this complete SkillSwap platform following the specifications above. Generate:

1. Complete Next.js web application with all pages and components
2. Complete Express.js backend with all API endpoints
3. Complete Prisma database schema and migrations
4. React Native mobile app with core features
5. Socket.io real-time messaging implementation
6. Stripe payment integration
7. Authentication with JWT and NextAuth
8. File upload with AWS S3
9. Email templates and sending
10. Unit tests for critical functions
11. API documentation (Swagger)
12. README with setup instructions

Structure the project as a monorepo with:
- `/apps/web` - Next.js frontend
- `/apps/mobile` - React Native app
- `/apps/backend` - Express.js API
- `/packages/database` - Prisma schema
- `/packages/ui` - Shared UI components
- `/packages/types` - Shared TypeScript types

Generate complete, production-ready code with proper error handling, validation, security, and documentation. Follow all best practices and modern patterns.
```

---

## Additional Instructions for MetaGPT

When generating this project, please ensure:

1. **All code is fully functional** - No placeholders or TODOs
2. **Complete error handling** - Try-catch blocks, validation, user-friendly errors
3. **Security best practices** - Input sanitization, authentication checks, rate limiting
4. **Responsive design** - Mobile-first approach, works on all screen sizes
5. **Performance optimized** - Code splitting, lazy loading, caching
6. **Well documented** - Comments explaining complex logic
7. **Type safety** - Full TypeScript coverage, no `any` types
8. **Consistent code style** - ESLint + Prettier configured
9. **Git ready** - .gitignore, README, proper project structure
10. **Deploy ready** - Environment variables documented, Docker files if needed

Generate the complete codebase with all files, configurations, and documentation needed to run this project in production.