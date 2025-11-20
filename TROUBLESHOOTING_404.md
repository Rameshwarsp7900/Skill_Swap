# Troubleshooting 404 Errors

## Common Causes and Solutions

### 1. Development Server Not Running

**Problem**: The Next.js development server isn't started.

**Solution**:
```bash
# Navigate to the web app directory
cd apps/web

# Install dependencies if needed
npm install

# Start the development server
npm run dev
```

The app should be available at `http://localhost:3000`

### 2. Wrong Port or URL

**Problem**: Trying to access the wrong port or URL.

**Solution**:
- Check the terminal output when running `npm run dev`
- Default is usually `http://localhost:3000`
- If port 3000 is in use, Next.js will use the next available port (3001, 3002, etc.)

### 3. Missing Environment Variables

**Problem**: Required environment variables are not set.

**Solution**:
```bash
# Copy the example env file
cp .env.example .env.local

# Edit .env.local with your actual values
# Required variables:
# - NEXT_PUBLIC_API_URL
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### 4. Build Errors

**Problem**: The app has TypeScript or build errors preventing it from running.

**Solution**:
```bash
# Check for TypeScript errors
npm run type-check

# Check for linting errors
npm run lint

# Try a clean build
rm -rf .next
npm run build
npm run dev
```

### 5. Missing Dependencies

**Problem**: Some npm packages are not installed.

**Solution**:
```bash
# Clean install all dependencies
rm -rf node_modules package-lock.json
npm install

# Or if using the monorepo root
cd ../..
npm install
```

### 6. Route Doesn't Exist

**Problem**: The page you're trying to access hasn't been created yet.

**Solution**:
Check if the route exists in the `app` directory:
```
apps/web/app/
├── (dashboard)/
│   ├── messages/
│   │   └── page.tsx  ← /messages route
│   └── layout.tsx
├── page.tsx          ← / (home) route
└── layout.tsx
```

### 7. Middleware or Auth Issues

**Problem**: Middleware is redirecting or blocking access.

**Solution**:
- Check `apps/web/middleware.ts` for any redirects
- Ensure you're authenticated if the route requires auth
- Check browser console for any errors

## Quick Diagnostic Steps

### Step 1: Check if Server is Running
```bash
# Look for a process on port 3000
netstat -ano | findstr :3000  # Windows
lsof -i :3000                  # Mac/Linux
```

### Step 2: Check Browser Console
1. Open browser DevTools (F12)
2. Check Console tab for JavaScript errors
3. Check Network tab for failed requests

### Step 3: Check Terminal Output
Look for errors in the terminal where you ran `npm run dev`:
- Build errors
- Module not found errors
- Port already in use errors

### Step 4: Verify File Structure
```bash
# List the app directory structure
ls -la apps/web/app/

# Check if page.tsx exists
ls -la apps/web/app/page.tsx
```

## Testing the Enhanced Components

### 1. Messages Page
The enhanced chat components should be accessible at:
```
http://localhost:3000/messages
```

### 2. Component Testing
To test individual components, create a test page:

```typescript
// apps/web/app/test/page.tsx
import { MessageBubbleEnhanced } from '@/components/chat/MessageBubbleEnhanced';
import { UserListEnhanced } from '@/components/chat/UserListEnhanced';
import { MessageInputEnhanced } from '@/components/chat/MessageInputEnhanced';

export default function TestPage() {
  const testMessage = {
    id: '1',
    senderId: 'user1',
    content: 'Hello, this is a test message!',
    createdAt: new Date(),
    sender: {
      id: 'user1',
      fullName: 'Test User',
    },
  };

  const testUsers = [
    {
      id: '1',
      fullName: 'John Doe',
      isOnline: true,
      unreadCount: 3,
      lastMessage: 'Hey, how are you?',
    },
    {
      id: '2',
      fullName: 'Jane Smith',
      isOnline: false,
      lastSeen: new Date(Date.now() - 3600000),
      lastMessage: 'See you tomorrow!',
    },
  ];

  return (
    <div className="min-h-screen bg-bg-primary p-8">
      <h1 className="text-2xl text-white mb-8">Component Testing</h1>
      
      {/* Test Message Bubble */}
      <div className="mb-8">
        <h2 className="text-white mb-4">Message Bubble</h2>
        <MessageBubbleEnhanced
          message={testMessage}
          isOwn={true}
          showAvatar={true}
          onReact={(emoji) => console.log('Reacted with:', emoji)}
          onDelete={() => console.log('Delete clicked')}
          onReply={() => console.log('Reply clicked')}
        />
      </div>

      {/* Test User List */}
      <div className="mb-8 max-w-md">
        <h2 className="text-white mb-4">User List</h2>
        <UserListEnhanced
          users={testUsers}
          selectedUserId="1"
          onSelectUser={(id) => console.log('Selected user:', id)}
        />
      </div>

      {/* Test Message Input */}
      <div className="mb-8">
        <h2 className="text-white mb-4">Message Input</h2>
        <MessageInputEnhanced
          onSendMessage={(msg, file) => console.log('Send:', msg, file)}
          onTyping={(typing) => console.log('Typing:', typing)}
        />
      </div>
    </div>
  );
}
```

Then access: `http://localhost:3000/test`

## Common Error Messages

### "Module not found"
```bash
# Install missing package
npm install <package-name>

# Or reinstall all
npm install
```

### "Cannot find module '@/components/...'"
```bash
# Check tsconfig.json has correct paths
# Should have:
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

### "date-fns not found"
```bash
npm install date-fns
```

### "framer-motion not found"
```bash
npm install framer-motion
```

### "lucide-react not found"
```bash
npm install lucide-react
```

## Still Having Issues?

### 1. Check the Full Error Message
- Read the complete error in the terminal
- Check browser console for client-side errors
- Look for stack traces

### 2. Verify Package Versions
```bash
# Check installed versions
npm list framer-motion
npm list lucide-react
npm list date-fns
```

### 3. Clear Next.js Cache
```bash
rm -rf .next
rm -rf node_modules/.cache
npm run dev
```

### 4. Check for Port Conflicts
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Kill process on port 3000 (Mac/Linux)
lsof -ti:3000 | xargs kill -9
```

### 5. Restart Everything
```bash
# Stop all processes
# Close terminal
# Reopen terminal
cd apps/web
npm install
npm run dev
```

## Need More Help?

If you're still seeing 404 errors:

1. **Share the exact URL** you're trying to access
2. **Share the terminal output** from `npm run dev`
3. **Share any error messages** from the browser console
4. **Confirm the file exists** at the expected path

---

**Last Updated**: November 20, 2025
