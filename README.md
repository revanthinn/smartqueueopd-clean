# QueueBuddy Mock Credentials

The system has been seeded with the following mock data in Firestore. 
**IMPORTANT:** You must manually create these users in your **Firebase Console > Authentication** tab using the email addresses and the default password below.

### 🔐 Default Credentials
- **Password for all accounts:** `Password@123`

---

### 🩺 Doctor Accounts
Use these to log in at `/doctor/login`.

| Name | Email | Department | Role |
|------|-------|------------|------|
| Dr. Sarah Connor | `doc1@hospital.com` | Cardiology | Doctor |
| Dr. James Smith | `doc2@hospital.com` | General Medicine | Doctor |
| Dr. Emily Blunt | `doc3@hospital.com` | Pediatrics | Doctor |

---

### 👥 Staff Accounts
Use these to log in at `/staff/login`. You can just enter the ID (e.g., `staff1`) or the full email.

| Name | Email / Staff ID | Role |
|------|------------------|------|
| Front Desk Alpha | `staff1` (`staff1@hospital.com`) | Registration Staff |
| Admin User | `admin1` (`admin1@hospital.com`) | Admin |

---

### 🛠 How to Test
1. **Initialize Database:** Go to `/staff/login` and click the "Initialize Database" button once. 
2. **Auth Setup:** Go to your Firebase Console and add these emails to the Authentication list with the password `Password@123`.
3. **Login:** Use the credentials above to access the Staff or Doctor dashboards.
