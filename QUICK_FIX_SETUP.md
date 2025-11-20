# Quick Fix for 404 Errors

## Immediate Steps to Fix

### 1. Install Missing Dependencies

Run these commands in the `apps/web` directory:

```bash
cd apps/web

# Install all required packages
npm install framer-motion lucide-react date-fns

# If you haven't installed base dependencies
npm install
```

### 2. Start the Development Server

```bash
# Make sure you're in apps/web directory
npm run dev
```

### 3. Access the Application

Open your browser and go to:
- **Home**: http://localhost:3000
- **Messages**: http://localhost:3000/messages
- **Dashboard**: http://localhost:3000/dashboard

## If Still Getting 404

### Check What's Running

```bash
# Windows
netstat -ano | findstr :3000

# Mac/Linux
lsof -i :3000
```

### Verify the App Structure

The messages page should exist at:
```
apps/web/app/(dashboard)/messages/page.tsx
```

### Check for Errors

Look at your terminal where `npm run dev` is running. You should see:
```
✓ Ready in 2.5s
○ Local:        http://localhost:3000
```

If you see errors instead, they need to be fixed first.

## Common Issues

### Issue 1: "Cannot find module"

**Fix**:
```bash
npm install
```

### Issue 2: "Port 3000 already in use"

**Fix**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Then restart
npm run dev
```

### Issue 3: TypeScript Errors

**Fix**:
```bash
# Check what's wrong
npm run type-check

# If there are errors in the new components, they might need type fixes
```

### Issue 4: Build Errors

**Fix**:
```bash
# Clear the build cache
rm -rf .next

# Rebuild
npm run dev
```

## Test the Enhanced Components

Once the server is running, you can test the components by:

1. **Navigate to Messages**: http://localhost:3000/messages
2. **Check Browser Console**: Press F12 and look for errors
3. **Verify Components Load**: You should see the enhanced UI

## What You Should See

When everything is working:

✅ **UserListEnhanced**: 
- Search bar at the top
- User list with avatars
- Online indicators (green dots)
- Unread count badges

✅ **MessageBubbleEnhanced**:
- Gradient message bubbles
- Hover to see reaction and menu buttons
- Smooth animations

✅ **MessageInputEnhanced**:
- Auto-resizing textarea
- File attachment button
- Character counter (when approaching limit)
- Send button with loading state

## Still Not Working?

### Option 1: Check the Existing Messages Page

```bash
# View the current messages page
cat apps/web/app/(dashboard)/messages/page.tsx
```

Make sure it's importing and using the enhanced components.

### Option 2: Create a Simple Test Page

Create `apps/web/app/test-components/page.tsx`:

```typescript
'use client';

import { MessageInputEnhanced } from '@/components/chat/MessageInputEnhanced';

export default function TestPage() {
  return (
    <div className="min-h-screen bg-bg-primary p-8">
      <h1 className="text-white text-2xl mb-4">Component Test</h1>
      <MessageInputEnhanced
        onSendMessage={(msg) => console.log('Message:', msg)}
      />
    </div>
  );
}
```

Then visit: http://localhost:3000/test-components

### Option 3: Check Environment Variables

Make sure you have `.env.local` in `apps/web/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
```

## Success Checklist

- [ ] `npm install` completed without errors
- [ ] `npm run dev` is running
- [ ] Terminal shows "Ready" message
- [ ] Browser can access http://localhost:3000
- [ ] No errors in browser console (F12)
- [ ] No errors in terminal

## Next Steps

Once the 404 is resolved:

1. Test all the enhanced components
2. Check that animations work smoothly
3. Test on mobile viewport
4. Verify accessibility features
5. Test file uploads
6. Test message reactions

---

**Need immediate help?** Share:
1. The exact URL showing 404
2. Terminal output from `npm run dev`
3. Browser console errors (F12 → Console tab)
