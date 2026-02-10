# 📅 Calendar Events Display Feature

## ✨ Feature Added!

Your sidebar calendar now **fetches and displays events** from Google Calendar!

## What's New

### Visual Indicators
- **Small dots** appear under dates that have events
- **Hover** over a date to see the number of events
- **Up to 3 dots** shown per date (if more events exist, they're still counted)
- **Color coded**: Blue dots on normal days, white dots on today

### Example:
```
Calendar:
┌─────────────────────┐
│  February 2026      │
├─────────────────────┤
│  1   2   3   4   5  │
│      •              │ ← Event on Feb 2nd
│  6   7   8   9  10  │
│                  •• │ ← 2 events on Feb 10th
└─────────────────────┘
```

## How It Works

### 1. Fetch Events
```typescript
// API: /api/get-events
GET /api/get-events
→ Returns all events for next 3 months
```

### 2. Display Indicators
```typescript
// Shows dots under dates with events
{hasEvents && (
  <div className="flex gap-0.5">
    {dayEvents.slice(0, 3).map(() => (
      <div className="w-1 h-1 rounded-full bg-blue-400" />
    ))}
  </div>
)}
```

### 3. Auto-Refresh
- Events are fetched when the page loads
- Updates automatically when you schedule a new event

## Files Changed

### New Files:
1. **`app/api/get-events/route.ts`**
   - API endpoint to fetch calendar events
   - Returns events for next 3 months
   - Uses Google Calendar API

### Modified Files:
1. **`app/input/input-client.tsx`**
   - Added `calendarEvents` state
   - Added `getEventsForDate()` helper
   - Updated calendar UI with event indicators
   - Auto-fetches events on mount

2. **`lib/auth.ts`**
   - Added `calendar.readonly` scope
   - **Important:** Users need to re-authenticate!

## Important: Re-Authentication Required

Since we added a new OAuth scope, **existing users need to log out and log back in**:

### Steps:
1. **Log out** from your app
2. **Log back in** with Google
3. **Accept** the new permission:
   - ✅ See your personal info
   - ✅ **View your calendar** (NEW)

### Why?
The `.readonly` scope allows the app to **read** your calendar events but **not modify** them. This is safer and doesn't require Google verification for read-only access.

## Test It Now

### Testing the Feature:
1. **Log out and log back in** (to get new permissions)
2. **Add some events** to your Google Calendar
3. **Refresh the app** - you should see dots under those dates!
4. **Hover** over a date with events to see the count

### Expected Behavior:
- ✅ Dots appear under dates with events
- ✅ Today's date shows white dots
- ✅ Other dates show blue dots
- ✅ Hover shows event count

## Scope Comparison

| Approach | Scope | Can Read | Can Write | Requires Verification |
|----------|-------|----------|-----------|----------------------|
| **Old** | `calendar` | ✅ | ✅ | ✅ Yes - Complex |
| **New** | `calendar.readonly` | ✅ | ❌ | ⚠️ Maybe - Simpler |
| **Link** | None | ❌ | ❌ | ❌ No |

We're using **hybrid approach**:
- **Read events**: `calendar.readonly` scope (shows in sidebar)
- **Write events**: Public calendar links (no scope needed)

## API Response Format

```json
{
  "success": true,
  "events": [
    {
      "id": "event123",
      "title": "Team Meeting",
      "start": "2026-02-12T14:00:00Z",
      "end": "2026-02-12T15:00:00Z",
      "location": "Conference Room A",
      "description": "Weekly sync",
      "color": "default"
    }
  ],
  "message": "Events fetched successfully"
}
```

## Features

### Current:
- ✅ Fetch events from Google Calendar
- ✅ Display event indicators (dots)
- ✅ Show event count on hover
- ✅ Auto-refresh on page load
- ✅ Handles up to 100 events

### Future Enhancements:
- [ ] Click date to see event details in modal
- [ ] Filter events by category
- [ ] Show event titles in calendar cells
- [ ] Real-time sync (websockets)
- [ ] Event color coding
- [ ] Week/month view with full details

## Troubleshooting

### No dots appearing?
1. **Check if you have events** in Google Calendar
2. **Re-authenticate** to get calendar permissions
3. **Check browser console** for errors
4. **Verify** events are in the next 3 months

### "Insufficient authentication scopes" error?
1. **Log out** from the app
2. **Clear browser data** (optional)
3. **Log back in** with Google
4. **Accept** the calendar permission

### Events not updating?
1. **Refresh the page** to fetch latest events
2. **Check** if the event is within 3 months from today

## Summary

Your sidebar calendar now shows which dates have events! 🎉

**Next Steps:**
1. Log out and log back in (for new permissions)
2. Add some test events to your Google Calendar
3. See the dots appear under those dates!

---

**Status:** ✅ Ready to use (after re-authentication)
