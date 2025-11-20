# 🎨 Social Card Integration Guide

## Overview

The animated Social Card component has been created and is ready to add to all pages (except messages page).

## Component Location

```
apps/web/components/ui/SocialCard.tsx
```

## How to Add to Pages

### Method 1: Add to Root Layout (Recommended)

Add to all pages at once by updating the root layout:

**File:** `apps/web/app/layout.tsx`

```tsx
import { SocialCard } from '@/components/ui/SocialCard';

export default function RootLayout({ children }: { children: React.Node }) {
  return (
    <html lang="en">
      <body>
        {children}
        
        {/* Social Card - Fixed position at bottom right */}
        <div className="fixed bottom-8 right-8 z-50">
          <SocialCard />
        </div>
      </body>
    </html>
  );
}
```

### Method 2: Add to Dashboard Layout

Add only to dashboard pages:

**File:** `apps/web/app/(dashboard)/layout.tsx`

```tsx
import { SocialCard } from '@/components/ui/SocialCard';

export default function DashboardLayout({ children }: { children: React.Node }) {
  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Your existing dashboard layout */}
      {children}
      
      {/* Social Card */}
      <div className="fixed bottom-8 right-8 z-50">
        <SocialCard />
      </div>
    </div>
  );
}
```

### Method 3: Exclude from Messages Page

If using root layout, exclude from messages:

**File:** `apps/web/app/(dashboard)/messages/page.tsx`

```tsx
'use client';

export default function MessagesPage() {
  // Hide social card on this page
  useEffect(() => {
    const socialCard = document.querySelector('.social-card');
    if (socialCard) {
      (socialCard.parentElement as HTMLElement).style.display = 'none';
    }
    
    return () => {
      const socialCard = document.querySelector('.social-card');
      if (socialCard) {
        (socialCard.parentElement as HTMLElement).style.display = 'block';
      }
    };
  }, []);
  
  return (
    // Your messages page content
  );
}
```

### Method 4: Conditional Rendering

Use pathname to conditionally show:

```tsx
'use client';

import { usePathname } from 'next/navigation';
import { SocialCard } from '@/components/ui/SocialCard';

export function ConditionalSocialCard() {
  const pathname = usePathname();
  const isMessagesPage = pathname?.includes('/messages');
  
  if (isMessagesPage) return null;
  
  return (
    <div className="fixed bottom-8 right-8 z-50">
      <SocialCard />
    </div>
  );
}
```

Then add to layout:

```tsx
import { ConditionalSocialCard } from '@/components/ui/ConditionalSocialCard';

export default function Layout({ children }) {
  return (
    <>
      {children}
      <ConditionalSocialCard />
    </>
  );
}
```

## Positioning Options

### Bottom Right (Default)
```tsx
<div className="fixed bottom-8 right-8 z-50">
  <SocialCard />
</div>
```

### Bottom Left
```tsx
<div className="fixed bottom-8 left-8 z-50">
  <SocialCard />
</div>
```

### Top Right
```tsx
<div className="fixed top-20 right-8 z-50">
  <SocialCard />
</div>
```

### Centered Bottom
```tsx
<div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
  <SocialCard />
</div>
```

## Mobile Responsiveness

Add responsive positioning:

```tsx
<div className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-50">
  <SocialCard />
</div>
```

Or hide on mobile:

```tsx
<div className="hidden md:block fixed bottom-8 right-8 z-50">
  <SocialCard />
</div>
```

## Customization

### Change Size

Modify the component:

```tsx
// Small
<div className="scale-75">
  <SocialCard />
</div>

// Large
<div className="scale-125">
  <SocialCard />
</div>
```

### Change Colors

Edit `apps/web/components/ui/SocialCard.tsx`:

```css
.social-card-background {
  background: radial-gradient(
    circle at 100% 107%,
    #your-color-1 0%,
    #your-color-2 30%,
    #your-color-3 60%,
    #your-color-4 100%
  );
}
```

### Add Links

Make boxes clickable:

```tsx
<motion.a
  href="https://instagram.com/skillswap"
  target="_blank"
  rel="noopener noreferrer"
  className="social-box social-box-1"
>
  <span className="social-icon">
    <Instagram className="w-5 h-5" />
  </span>
</motion.a>
```

## Testing

### Test on Different Pages

1. Home page: Should show
2. Dashboard: Should show
3. Messages: Should NOT show
4. Profile: Should show
5. Sessions: Should show

### Test Interactions

1. Hover over card - should scale up
2. Hover over boxes - should slide in
3. Hover over icons - should glow
4. Click (if links added) - should navigate

### Test Responsiveness

1. Desktop: Full size, bottom right
2. Tablet: Slightly smaller
3. Mobile: Hidden or very small

## Troubleshooting

### Card Not Showing

**Check:**
1. Import path is correct
2. Component is in the right location
3. z-index is high enough (z-50)
4. No CSS conflicts

### Animations Not Working

**Check:**
1. Framer Motion is installed
2. Component is client-side ('use client')
3. No conflicting CSS

### Positioning Issues

**Check:**
1. Parent has relative positioning
2. Fixed positioning is working
3. Viewport is large enough

## Quick Implementation

**Fastest way to add everywhere except messages:**

1. Create wrapper component:

```tsx
// apps/web/components/ui/ConditionalSocialCard.tsx
'use client';

import { usePathname } from 'next/navigation';
import { SocialCard } from './SocialCard';

export function ConditionalSocialCard() {
  const pathname = usePathname();
  if (pathname?.includes('/messages')) return null;
  
  return (
    <div className="fixed bottom-8 right-8 z-50 hidden md:block">
      <SocialCard />
    </div>
  );
}
```

2. Add to root layout:

```tsx
// apps/web/app/layout.tsx
import { ConditionalSocialCard } from '@/components/ui/ConditionalSocialCard';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <ConditionalSocialCard />
      </body>
    </html>
  );
}
```

Done! 🎉

## Examples

### With Social Links

```tsx
const socialLinks = {
  instagram: 'https://instagram.com/skillswap',
  twitter: 'https://twitter.com/skillswap',
  discord: 'https://discord.gg/skillswap',
};

<SocialCard links={socialLinks} />
```

### With Custom Position

```tsx
<SocialCard 
  position="bottom-left"
  size="small"
  hideOnMobile={true}
/>
```

---

**Status:** Component Ready ✅
**Integration:** 5-10 minutes
**Testing:** 5 minutes
**Total Time:** 10-15 minutes

🚀 **Ready to add beautiful social presence to your app!**
