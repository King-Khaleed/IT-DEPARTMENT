# Departmental Web Portal (V2)

This project is a modern, full-stack web application for a university's IT Department, built with Next.js and Supabase. It serves as a central hub for students, lecturers, and staff, providing public information and role-based dashboards for internal management.

## Project Overview

The portal solves the need for a centralized, dynamic, and easy-to-manage online presence for the IT department. It replaces static web pages with a dynamic system where content (news, courses, documents) can be managed by staff, course materials can be uploaded by lecturers, and students can access information relevant to their enrollment.

### Key Features & Functionalities

*   **Public-Facing Website**: A fully responsive website featuring a Homepage, About, News, Courses, Gallery, and Contact pages.
*   **Role-Based Authentication**: Secure signup and login for three distinct user roles: Staff, Lecturer, and Student.
*   **Staff Dashboard**: A comprehensive interface for staff to manage site content, including:
    *   Creating and editing courses and assigning lecturers.
    *   Managing student enrollments.
    *   Publishing news articles.
    *   Uploading documents (newsletters, timetables).
    *   Managing the public image gallery.
*   **Lecturer Dashboard**: A dedicated space for lecturers to view their assigned courses and manage course materials.
*   **Student Dashboard**: A personalized dashboard for students to view their enrolled courses and download materials.
*   **Supabase Integration**: Leverages Supabase for database, authentication, storage, and row-level security.

## Tech Stack

*   **Framework**: [Next.js](https://nextjs.org/) (App Router)
*   **Language**: TypeScript
*   **UI**: [React](https://reactjs.org/), [ShadCN UI](https://ui.shadcn.com/), [Tailwind CSS](https://tailwindcss.com/)
*   **Backend**: [Supabase](https://supabase.io/) (Database, Auth, Storage, Edge Functions)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Form Management**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)

## Installation Guide

Follow these steps to set up and run the project locally.

**Prerequisites:**
*   Node.js (v18 or later)
*   npm or yarn
*   A Supabase account

**1. Clone the repository:**
```bash
git clone <your-repository-url>
cd <project-directory>
```

**2. Install dependencies:**
```bash
npm install
```

**3. Set up Supabase:**
*   Create a new project on [Supabase](https://supabase.com/).
*   Navigate to the **SQL Editor** and run the setup script located in the project (or provided by the development team) to create tables, policies, and storage buckets.

**4. Configure Environment Variables:**
*   In your Supabase project, go to **Project Settings > API**.
*   Create a new file named `.env.local` in the root of your project directory.
*   Copy the contents of `.env.example` (if present) or use the template below and fill in your Supabase Project URL and Anon Key.

```sh
# .env.local
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

**5. Configure Next.js for Supabase Images:**
*   Open `next.config.ts`.
*   Add your Supabase project's hostname to the `images.remotePatterns` array. Your hostname is the part of your Supabase URL after `https://`.

```ts
// next.config.ts
const nextConfig = {
  images: {
    remotePatterns: [
      // ... other patterns
      {
        protocol: 'https',
        hostname: 'YOUR_SUPABASE_HOSTNAME.supabase.co',
      },
    ],
  },
};
```

## Usage Instructions

**Running the development server:**
To start the local development server, run:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (or the specified port) in your browser to see the application.

**Building for production:**
To create a production-ready build of the application, run:
```bash
npm run build
```

**Running the production build locally:**
To start the production server, run:
```bash
npm run start
```

## Folder Structure

Here is a brief overview of the key directories in this project:

```
/
├── public/                # Static assets (images, fonts, favicons)
├── src/
│   ├── app/               # Next.js App Router: pages and layouts
│   │   ├── (public)/      # Route group for public pages
│   │   ├── dashboard/     # Role-based dashboard pages
│   │   ├── api/           # API routes
│   │   └── layout.tsx     # Root layout
│   ├── components/        # Reusable React components
│   │   ├── ui/            # ShadCN UI components
│   │   └── layout/        # Layout components (Header, Footer)
│   ├── contexts/          # React contexts (e.g., AuthContext)
│   ├── hooks/             # Custom React hooks (e.g., use-toast)
│   ├── lib/               # Core logic, utilities, Supabase client
│   └── styles/            # Global styles
├── .env.local             # Environment variables (DO NOT COMMIT)
├── next.config.ts         # Next.js configuration
├── tailwind.config.ts     # Tailwind CSS configuration
└── tsconfig.json          # TypeScript configuration
```

## Deployment Guide

This project is configured for easy deployment to **Firebase App Hosting**.

1.  **Initialize Firebase:** If you haven't already, install the Firebase CLI (`npm install -g firebase-tools`) and log in (`firebase login`). Initialize Firebase in your project directory (`firebase init`).
2.  **Configure `apphosting.yaml`:** This file is already present and contains the basic run configuration. You can adjust settings like `maxInstances` as needed.
3.  **Deploy:** From your project root, run the following command:
    ```bash
    firebase apphosting:backends:deploy
    ```
    Follow the prompts from the Firebase CLI to select your project and deploy the backend.

## Contribution Guidelines

We welcome contributions! Please follow these steps:

1.  **Fork the repository.**
2.  **Create a new branch** for your feature or bug fix: `git checkout -b feature/your-feature-name`.
3.  **Make your changes** and commit them with clear, descriptive messages.
4.  **Push your branch** to your fork: `git push origin feature/your-feature-name`.
5.  **Create a Pull Request** to the `main` branch of the original repository.
6.  Ensure your code follows the existing style and conventions.

