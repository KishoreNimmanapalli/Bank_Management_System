# BANK PORTAL — Bank Management System

A full-stack banking simulation application built using **Python, Django REST Framework, React, and MySQL**.

## Features

- Customer registration and JWT authentication
- Secure login and protected routes
- Bank account creation and account management
- Deposit and withdrawal operations
- Money transfers between accounts
- Transaction history with search and filtering
- Customer profile management
- Responsive dashboard

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- HTML5 and CSS3
- Axios
- React Router

**Backend**
- Python
- Django
- Django REST Framework
- Simple JWT

**Database**
- MySQL 8.0

## Project Structure

```text
Bank_Management_System/
├── Backend/
│   ├── accounts/
│   ├── customers/
│   ├── transactions/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
├── Frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/KishoreNimmanapalli/Bank_Management_System.git
cd Bank_Management_System
```

### 2. Backend setup

```bash
cd Backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Configure your database credentials and Django secret key in a local `.env` file.

Run migrations:

```bash
python manage.py migrate
```

Start backend:

```bash
python manage.py runserver
```

Backend: http://127.0.0.1:8000/

### 3. Frontend setup

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

Frontend: http://localhost:5173/

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/customers/register/` | Customer registration |
| POST | `/api/token/` | Login |
| POST | `/api/token/refresh/` | Refresh access token |
| GET | `/api/accounts/` | List accounts |
| POST | `/api/accounts/create/` | Create account |
| POST | `/api/transactions/deposit/` | Deposit |
| POST | `/api/transactions/withdraw/` | Withdraw |
| POST | `/api/transactions/transfer/` | Transfer |
| GET | `/api/transactions/history/` | Transaction history |
| GET/PATCH | `/api/customers/profile/` | Customer profile |

## Security

- JWT-based authentication
- Protected API endpoints
- Customer-specific account access
- Environment variables for sensitive configuration
- Input validation for transaction amounts

## Project Purpose

This project was developed as a practical full-stack development project to demonstrate REST API development, database integration, authentication, frontend development, and backend business logic.

**Note:** This is an educational banking simulation, not a real banking application.