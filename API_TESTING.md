# SkillSwap API Testing Guide

Quick reference for testing the SkillSwap API endpoints.

## Base URL

```
http://localhost:8080
```

## Authentication

### 1. Register New User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!",
    "fullName": "Test User",
    "locationCity": "New York",
    "locationCountry": "USA"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "test@example.com",
      "fullName": "Test User",
      "creditsBalance": 10,
      "verificationStatus": "UNVERIFIED"
    },
    "token": "jwt-token-here"
  },
  "message": "Registration successful"
}
```

### 2. Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "jwt-token-here"
  },
  "message": "Login successful"
}
```

## User Endpoints

### 3. Get Current User

```bash
curl http://localhost:8080/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. Update Profile

```bash
curl -X PUT http://localhost:8080/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "Passionate about teaching and learning",
    "phone": "+1234567890"
  }'
```

### 5. Get User by ID

```bash
curl http://localhost:8080/api/users/USER_ID
```

### 6. Get User Stats

```bash
curl http://localhost:8080/api/users/USER_ID/stats
```

## Skills Endpoints

### 7. Get All Skills

```bash
curl http://localhost:8080/api/skills
```

### 8. Search Skills

```bash
curl "http://localhost:8080/api/skills/search?q=design"
```

### 9. Get Skill Categories

```bash
curl http://localhost:8080/api/skills/categories
```

### 10. Add User Skill

```bash
curl -X POST http://localhost:8080/api/skills/user-skills \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skillId": "SKILL_UUID",
    "skillType": "OFFERING",
    "proficiencyLevel": "INTERMEDIATE",
    "yearsExperience": 3,
    "hourlyCredits": 2,
    "description": "I can teach you the basics and advanced techniques"
  }'
```

### 11. Get My Skills

```bash
curl http://localhost:8080/api/skills/user-skills/my-skills \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 12. Get User's Skills

```bash
curl http://localhost:8080/api/skills/users/USER_ID/skills
```

## Session Endpoints

### 13. Create Session Request

```bash
curl -X POST http://localhost:8080/api/sessions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "teacherId": "TEACHER_USER_ID",
    "userSkillId": "USER_SKILL_ID",
    "sessionType": "REMOTE",
    "scheduledAt": "2024-12-01T14:00:00Z",
    "durationHours": 2,
    "remoteMeetingLink": "https://zoom.us/j/123456789",
    "sessionNotes": "Looking forward to learning from you!"
  }'
```

### 14. Get Session Details

```bash
curl http://localhost:8080/api/sessions/SESSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 15. Accept Session

```bash
curl -X PUT http://localhost:8080/api/sessions/SESSION_ID/accept \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 16. Decline Session

```bash
curl -X PUT http://localhost:8080/api/sessions/SESSION_ID/decline \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Schedule conflict"
  }'
```

### 17. Cancel Session

```bash
curl -X PUT http://localhost:8080/api/sessions/SESSION_ID/cancel \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Personal emergency"
  }'
```

### 18. Check-in to Session

```bash
curl -X POST http://localhost:8080/api/sessions/SESSION_ID/checkin \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 19. Complete Session

```bash
curl -X POST http://localhost:8080/api/sessions/SESSION_ID/complete \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 20. Get Upcoming Sessions

```bash
curl http://localhost:8080/api/sessions/upcoming \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 21. Get Past Sessions

```bash
curl http://localhost:8080/api/sessions/past \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 22. Get Session Requests

```bash
curl http://localhost:8080/api/sessions/requests \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Message Endpoints

### 23. Get Conversations

```bash
curl http://localhost:8080/api/messages/conversations \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 24. Get Messages with User

```bash
curl http://localhost:8080/api/messages/conversations/USER_ID/messages \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 25. Send Message

```bash
curl -X POST http://localhost:8080/api/messages \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverId": "RECEIVER_USER_ID",
    "messageText": "Hi! I would love to learn from you.",
    "messageType": "TEXT"
  }'
```

### 26. Mark Message as Read

```bash
curl -X PUT http://localhost:8080/api/messages/MESSAGE_ID/read \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Credit Endpoints

### 27. Get Credit Balance

```bash
curl http://localhost:8080/api/credits/balance \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 28. Get Transaction History

```bash
curl "http://localhost:8080/api/credits/transactions?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 29. Get Transactions by Type

```bash
curl "http://localhost:8080/api/credits/transactions?type=SESSION_COMPLETE" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Review Endpoints

### 30. Submit Review

```bash
curl -X POST http://localhost:8080/api/reviews \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "SESSION_ID",
    "overallRating": 5,
    "teachingQualityRating": 5,
    "communicationRating": 5,
    "punctualityRating": 5,
    "reviewText": "Excellent teacher! Learned so much."
  }'
```

### 31. Get User Reviews

```bash
curl "http://localhost:8080/api/reviews/users/USER_ID/reviews?page=1&limit=20"
```

## Notification Endpoints

### 32. Get Notifications

```bash
curl http://localhost:8080/api/notifications \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 33. Get Unread Notifications

```bash
curl "http://localhost:8080/api/notifications?unread_only=true" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 34. Mark Notification as Read

```bash
curl -X PUT http://localhost:8080/api/notifications/NOTIFICATION_ID/read \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 35. Mark All Notifications as Read

```bash
curl -X PUT http://localhost:8080/api/notifications/read-all \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Testing Workflow Example

### Complete User Journey

```bash
# 1. Register
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"newuser@test.com","password":"Test123!","fullName":"New User","locationCity":"NYC","locationCountry":"USA"}' \
  | jq -r '.data.token')

# 2. Get my profile
curl http://localhost:8080/api/users/me \
  -H "Authorization: Bearer $TOKEN"

# 3. Get all skills
curl http://localhost:8080/api/skills

# 4. Add a skill I'm offering
curl -X POST http://localhost:8080/api/skills/user-skills \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"skillId":"SKILL_ID","skillType":"OFFERING","proficiencyLevel":"INTERMEDIATE","hourlyCredits":1}'

# 5. Check my credit balance
curl http://localhost:8080/api/credits/balance \
  -H "Authorization: Bearer $TOKEN"
```

## WebSocket Testing (Socket.io)

### Connect to Socket.io

```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:8080', {
  auth: {
    token: 'YOUR_JWT_TOKEN'
  }
});

socket.on('connect', () => {
  console.log('Connected to Socket.io');
});

// Join conversation
socket.emit('join_conversation', 'OTHER_USER_ID');

// Send message
socket.emit('send_message', {
  receiverId: 'OTHER_USER_ID',
  messageText: 'Hello!',
  messageType: 'TEXT'
});

// Listen for new messages
socket.on('new_message', (message) => {
  console.log('New message:', message);
});

// Typing indicator
socket.emit('typing', 'OTHER_USER_ID');
socket.emit('stop_typing', 'OTHER_USER_ID');
```

## Response Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request (validation error)
- **401**: Unauthorized (invalid/missing token)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found
- **500**: Internal Server Error

## Error Response Format

```json
{
  "success": false,
  "error": "Error message here"
}
```

## Success Response Format

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

## Pagination Response Format

```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

## Tips

1. **Save the JWT token** after login/register for subsequent requests
2. **Use environment variables** for tokens in scripts
3. **Check response status codes** to handle errors
4. **Use jq** for parsing JSON responses in bash
5. **Test with Postman** for a better UI experience

## Postman Collection

Import this into Postman for easier testing:

```json
{
  "info": {
    "name": "SkillSwap API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:8080"
    },
    {
      "key": "token",
      "value": ""
    }
  ]
}
```

---

**Happy Testing! 🧪**
