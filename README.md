# Devies Reads - Frontend Application

A book collection management application built with React, TypeScript, and Vite for the Devies job test.

## Features Implemented

### Core Requirements
- **Books List Page** with sorting functionality
  - Sort by: Name, Most Read, Currently Reading, Most Want to Read
  - Search books by name (bonus feature)
- **Book Detail Page**
  - View detailed book information (cover, description, genre, statistics)
  - Rate books (1-5 stars) when logged in
  - Add books to shelf status (Read, Reading, Want to Read) when logged in
- **Authentication**
  - Login page
  - Register page (bonus feature)
  - Persistent authentication using JWT tokens

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Zustand** - Lightweight state management
- **Axios** - HTTP client for API calls

## Project Structure

```
src/
├── components/
│   └── Layout.tsx          # Navigation and layout wrapper
├── pages/
│   ├── BooksList.tsx       # Books listing with search and sorting
│   ├── BookDetail.tsx      # Book details with rating/shelf actions
│   ├── Login.tsx           # User login
│   └── Register.tsx        # User registration
├── services/
│   └── api.ts              # API client and endpoint definitions
├── store/
│   └── authStore.ts        # Authentication state management
├── types/
│   └── index.ts            # TypeScript type definitions
├── App.tsx                 # Root component with routing
└── main.tsx                # Application entry point
```

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at http://localhost:5173/

### Build

```bash
npm run build
```

## API Integration

This application integrates with the Devies Reads backend API:
- **Base URL**: https://devies-reads-be.onrender.com
- **Documentation**: https://devies-reads-be.onrender.com/swagger

Authentication tokens are stored in localStorage and automatically included in API requests.

## Implementation Notes

- Clean separation of concerns with dedicated folders for pages, components, services, and stores
- Centralized API handling with Axios interceptors for authentication
- Type-safe implementation using TypeScript throughout
- State management using Zustand for simplicity
- Inline styles used per project requirements (no styling focus needed)

## Note

The backend is hosted on a free tier that may spin down when inactive. Initial API requests may take longer as the server wakes up. The database is in-memory and will reset when the server restarts.
