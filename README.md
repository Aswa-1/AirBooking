
# AirBooking - Flight Booking Management System

## Project Overview

AirBooking is a full-stack flight booking web application developed using Django REST Framework and React.

The application allows customers to register, search flights, book tickets, make simulated payments, and manage their bookings. Admin users can approve customers, manage flights, update flight status, and monitor booking statistics.

## Technologies Used

### Backend
- Python
- Django
- Django REST Framework
- Django REST Framework Simple JWT
- SQLite

### Frontend
- React.js
- Vite
- Axios
- HTML
- CSS
- JavaScript

## Main Features

### Customer
- User Registration
- JWT Authentication
- Flight Search
- Flight Details
- Ticket Booking
- Simulated Payment
- My Bookings
- Booking Cancellation

### Admin
- Admin Login
- Approve or Reject Users
- Add Flights
- Edit Flights
- Delete Flights
- Update Flight Status
- View All Bookings
- Booking Statistics
- Revenue Overview

## Project Structure

```text
AirBooking/
│
├── backend/
│   ├── accounts/
│   ├── flights/
│   ├── bookings/
│   ├── config/
│   └── manage.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## Backend Setup

1. Clone the repository.

```bash
git clone https://github.com/Aswa-1
```

2. Open the backend folder.

```bash
cd AirBooking/backend
```

3. Create and activate a virtual environment.

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

4. Install dependencies.

```bash
pip install -r requirements.txt
```

5. Apply migrations.

```bash
python manage.py migrate
```

6. Create an admin account.

```bash
python manage.py createsuperuser
```

7. Start the backend server.

```bash
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

## Frontend Setup

1. Open a new terminal.

2. Navigate to the frontend folder.

```bash
cd AirBooking/frontend
```

3. Install dependencies.

```bash
npm install
```

4. Start the frontend server.

```bash
npm run dev
```

Frontend URL:

http://localhost:5173/

## API Endpoints

### Authentication

| Method | Endpoint |
|---|---|
| POST | /api/auth/register/ |
| POST | /api/auth/login/ |
| POST | /api/auth/token/refresh/ |
| GET | /api/auth/me/ |

### Flights

| Method | Endpoint |
|---|---|
| GET | /api/flights/search/ |
| GET | /api/flights/{id}/ |

### Bookings

| Method | Endpoint |
|---|---|
| POST | /api/bookings/ |
| GET | /api/bookings/ |
| GET | /api/bookings/my-bookings/ |
| GET | /api/bookings/{id}/ |
| POST | /api/bookings/{id}/cancel/ |

### Admin

| Method | Endpoint |
|---|---|
| GET | /api/admin/users/pending/ |
| POST | /api/admin/users/{id}/approve/ |
| POST | /api/admin/users/{id}/reject/ |
| GET | /api/admin/flights/ |
| POST | /api/admin/flights/create/ |
| PUT | /api/admin/flights/{id}/update/ |
| DELETE | /api/admin/flights/{id}/delete/ |
| PUT | /api/admin/flights/{id}/status/ |
| GET | /api/admin/bookings/ |
| GET | /api/admin/bookings/statistics/ |

## Payment

The application currently uses a simulated payment process. No real payment gateway is connected.

## Flight Status

Flight status can currently be updated manually by the admin. External live flight tracking integration is not implemented.

## Email Notifications

Approval email automation using Celery is not implemented in the current version.

## Database

SQLite is used as the development database.

## Future Improvements

- Real payment gateway integration
- Live flight tracking API integration
- Celery-based email notifications
- Production database configuration



## Project Demo Video

Watch the working demonstration of the AirBooking application:

[Watch AirBooking Demo](https://drive.google.com/file/d/1q4rdLtrwPJ_tGavQkPgB3XCCRUfdJbt2/view?usp=sharing)
