# Google Calendar Integration

## Overview

This feature allows users to automatically schedule events to their Google Calendar after the AI extracts event details from flyers or voice notes.

## How It Works

1. **User uploads a flyer/voice note**: The user can upload an image or use voice input
2. **AI extracts event details**: The AI (using Mistral) parses the date, time, location, and other details
3. **User clicks "Confirm & Schedule"**: A button appears under the extracted event details
4. **Backend creates the event**: Using the Google Calendar API with the user's OAuth tokens
5. **User gets notified**: The event appears on their Google Calendar with a notification

## Technical Implementation

### Files Added/Modified

#### New Files:
- `app/api/schedule-event/route.ts` - API endpoint for creating calendar events

#### Modified Files:
- `app/input/input-client.tsx` - Added scheduling UI and functionality
- `lib/auth.ts` - Added Google Calendar API scope

### API Endpoint: `/api/schedule-event`

**Method:** POST

**Request Body:**
```json
{
  "event": {
    "name": "Event Name",
    "date": "2026-02-12",
    "time": "16:00:00",
    "location": "Event Location",
    "additional_info": ["Info 1", "Info 2"]
  },
  "userEmail": "user@example.com"
}
```

**Response (Success):**
```json
{
  "success": true,
  "eventId": "google_event_id",
  "eventLink": "https://calendar.google.com/...",
  "message": "Event successfully added to your calendar!"
}
```

**Response (Error):**
- 401: Unauthorized (not logged in)
- 403: Google account not connected
- 500: Failed to create event

### Authentication Flow

The implementation uses the existing `better-auth` OAuth tokens stored in the database:

1. User signs in with Google (existing flow)
2. OAuth tokens (access_token, refresh_token) are stored in the `Account` table
3. When scheduling an event, the API retrieves these tokens
4. The tokens are used to authenticate with Google Calendar API

### Key Features

✅ **No additional authentication required** - Uses existing Google OAuth
✅ **Automatic token refresh** - Handles expired tokens gracefully
✅ **Email notifications** - User gets notified via Google Calendar
✅ **Event attendees** - Adds user as attendee to ensure notification
✅ **Default duration** - Sets 1-hour duration if not specified
✅ **Timezone aware** - Uses user's local timezone
✅ **Error handling** - Comprehensive error messages and retry logic

## User Experience

### Before Scheduling
```
┌─────────────────────────────┐
│ Extracted Event Details:    │
│ Name: Tech Networking Night │
│ Date: Feb 12th, 2026        │
│ Time: 4:00 PM              │
│ Location: Innovation Hub    │
│                            │
│ [Confirm & Schedule]       │
└─────────────────────────────┘
```

### During Scheduling
```
┌─────────────────────────────┐
│ [⏳ Scheduling...]          │
└─────────────────────────────┘
```

### After Success
```
┌─────────────────────────────┐
│ [✓ Scheduled!]             │
│                            │
│ ✅ Event successfully      │
│ added to your Google       │
│ Calendar! 🎉               │
└─────────────────────────────┘
```

## Setup Instructions

### 1. Environment Variables

Already configured in `.env`:
```env
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URL=http://localhost:3000/api/auth/callback/google
```

### 2. Google Cloud Console Setup

The existing Google OAuth credentials need to have the Calendar API enabled:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Enable the **Google Calendar API**:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"
4. No need to create new credentials - uses existing OAuth client

### 3. User Re-authentication

**IMPORTANT:** Users who authenticated before this update need to re-authenticate to grant Calendar permissions:

1. Log out from the application
2. Log back in with Google
3. Accept the new Calendar permission prompt

The new scope includes:
- `openid` (existing)
- `email` (existing)
- `profile` (existing)
- `https://www.googleapis.com/auth/calendar` (**NEW**)

## Usage Example

```typescript
// Frontend usage (already implemented in input-client.tsx)
const handleScheduleEvent = async () => {
  const response = await fetch("/api/schedule-event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event: {
        name: "Tech Networking Night",
        date: "2026-02-12",
        time: "16:00:00",
        location: "Innovation Hub",
        additional_info: ["Bring business cards"]
      },
      userEmail: "user@example.com"
    }),
  });
  
  const data = await response.json();
  console.log(data.eventLink); // Link to view event in Google Calendar
};
```

## Error Handling

The implementation handles various error scenarios:

| Error | Cause | Resolution |
|-------|-------|------------|
| 401 Unauthorized | User not logged in | Redirect to login |
| 403 Forbidden | Google account not connected | Prompt user to connect |
| 401 Token Expired | Refresh token invalid | Re-authenticate with Google |
| 400 Bad Request | Missing event fields | Validate input before submission |
| 500 Server Error | Google API error | Retry or contact support |

## Security Considerations

✅ **Session validation** - Verifies user session before creating events
✅ **Token encryption** - OAuth tokens stored securely in database
✅ **Scope limitation** - Only requests necessary Calendar permissions
✅ **User ownership** - Only creates events for authenticated user
✅ **No service account** - Uses user's own Google account (not a shared service account)

## Future Enhancements

Potential improvements for future versions:

- [ ] Edit existing events
- [ ] Delete scheduled events
- [ ] Bulk event creation
- [ ] Recurring event support
- [ ] Multiple attendees support
- [ ] Custom event colors
- [ ] Integration with Tasks
- [ ] Calendar view showing scheduled events

## Testing

To test the feature:

1. Upload a flyer with event details
2. Wait for AI to extract event information
3. Click "Confirm & Schedule to Calendar"
4. Check your Google Calendar for the event
5. Verify you received a notification

## Troubleshooting

### "Google account not connected"
- Log out and log back in with Google
- Ensure you're using the same Google account

### "Token expired"
- Clear browser cookies
- Log in again to refresh tokens

### Event not appearing in calendar
- Check spam/junk email for calendar invite
- Verify timezone settings
- Check Google Calendar sync settings

## Dependencies

- `googleapis` - Google API client library
- `better-auth` - Authentication (already in use)
- `@prisma/client` - Database access (already in use)

No additional dependencies needed! ✨
