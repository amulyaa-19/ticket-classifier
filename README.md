# Ticket Classification API

A backend API that reads, classifies, and routes customer support emails for a residential safe-deposit locker service. 

## Quick Start 

This project uses `mongodb-memory-server`, so there's no `.env` to configure and no external database to connect. A temporary in-memory MongoDB instance spins up automatically on server start.

**Note:**  The DB is in-memory , all data resets when the server. I have implemented this to keep the setup process simple.

## Prerequisites
- Node.js (v16+)


## 1. Clone the Repository

First, clone the private repository to your local machine and navigate into the project folder:

```bash
git clone https://github.com/amulyaa-19/ticket-classifier.git
cd ticket-classifier
```


## 2. Start the Backend API

Open a terminal and then:

```bash
npm install
npm run dev
```


Server starts on `http://localhost:3000` and logs confirmation of the in-memory DB connection.

---

## API Contract

### `POST /api/tickets/classify`
Classifies an incoming email and stores it as a ticket.

**Request:**
```json
{
  "email_id": "msg_002",
  "title": "Urgent: Locker 4c won't open",
  "body": "I am standing in front of my locker and the biometric scanner is jammed. Please help immediately!"
  "locker_number": "4c",
  "location": "Sunset Towers"
}
```

**Response:**
```json
{
    "email_id": "msg_002",
    "status": "success",
    "data": {
        "category": "LOCKER_ACCESS_ISSUE",
        "priority": "HIGH",
        "suggested_auto_reply": "We see you are having trouble accessing your locker. A technician has been notified to check the biometric/pin panel."
    }
}
```

### `GET /api/tickets`
Lists tickets, filterable by query params: `priority`, `status`.


---

##  Core Design Decisions

**The Classification Engine**: 
For the routing logic, I went with a weighted keyword scoring approach. Since society locker issues can be predictable (residents are usually locked out, paying rent, or reporting damage), the system doesn't need to be overly complex. It just checks the email text against specific keyword lists and scores them. It’s fast, runs entirely locally, and is easy to maintain, if a ticket ever gets misrouted, fixing it just means updating a word array.

**Making the API Actually Useful:**
I wanted the API to also be helpful to Ops team and reduce their efforts. So instead of just returning something basic like `{"category": "BILLING"}`, the response also calculates a priority level and includes a `suggested_auto_reply`. 

**Adding the GET Endpoint:**
Just saving data to a database isn't super helpful if the Ops team can't access it. I decided to build out a `GET /api/tickets` endpoint with query filters so the team can actually use the data. It lets them filter for things like "show me all open critical tickets" or "show me all access issues at Sunrise Towers," which is exactly what they'd need to power an internal dashboard. 


---

## Categories & Priority

Categories map to the actual lifecycle of a resident using a locker:

| Category | Description |
|---|---|
| `ACCOUNT_KYC` | Onboarding, document verification |
| `BOOKING_ALLOTMENT` | Requesting, upgrading, cancelling a locker |
| `BILLING_PAYMENT` | Rent dues, refunds, invoice queries |
| `LOCKER_ACCESS_ISSUE` | Biometric failure, jammed door, lockout |
| `COMPLAINT_DAMAGE` | Missing items, vandalism, theft — always high-sensitivity |
| `GENERAL_QUERY` | FAQs, hours, policy questions |


**Priority is not rigidly tied to category.** Each category has a default priority, but the body is scanned for urgency signals that can bump it up:

| Category | Default Priority | Bump Trigger | Bumped To |
|---|---|---|---|
| `COMPLAINT_DAMAGE` | HIGH | "stolen", "missing", "police" | CRITICAL |
| `LOCKER_ACCESS_ISSUE` | MEDIUM | "locked out", "emergency" | HIGH |
| `BILLING_PAYMENT` | MEDIUM | "urgent", "overdue notice" | HIGH |
| `BOOKING_ALLOTMENT` | LOW | — | — |
| `ACCOUNT_KYC` | LOW | — | — |
| `GENERAL_QUERY` | LOW | — | — |

This ensures a resident reporting a possible theft gets surfaced immediately instead of waiting behind routine billing questions, without hardcoding every category to a fixed severity.

---

## Data Storage & Long-Term Value

The schema captures business-critical metadata beyond just the classification specifically `locker_number` and `location` so the stored data is useful for more than routing a single email. With the `GET /api/tickets` endpoint, Ops can query this over time to:

1. **Spot hardware failures.** If one building logs 40 `LOCKER_ACCESS_ISSUE` tickets in a morning, that's a localized power or hardware fault, not 40 isolated user errors.
2. **Track SLAs.** Using `createdAt` timestamps against `status` transitions (`OPEN` → `RESOLVED`), the team can measure actual resolution time per priority tier.
3. **Plan staffing.** If `BILLING_PAYMENT` consistently makes up 60% of ticket volume, that's a signal to either add finance support headcount or fix the billing UI upstream.



---

## Future Improvements

- **In-memory DB:** Used this for testing but for production  swapping `mongodb-memory-server` for a persistent Mongo instance with proper indexes on `category`, `priority`, `status` would be a better choice.
- **Integration tests:** Adding a Jest + Supertest suite to verify the routing logic.
- **Auth & rate limiting:** Adding API keys and basic rate limiting so the endpoints can't be spammed by a buggy frontend client or a malicious actor.
- **Email Integration:** Currently, the API returns a suggested_auto_reply text. In the future, I would integrate an email service to actually fire off this context-aware acknowledgment directly to the customer the moment the ticket is classified.