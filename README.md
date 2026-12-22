# Mangaluru Tumakuru Shift Match

Build Find My Work – Student Part-Time Job Marketplace

Build a modern, professional, mobile-first job marketplace website called Find My Work.

Project Idea

Find My Work connects college students and part-time workers with local employers who need temporary, evening, weekend, event-based and one-day workers.

Our initial target cities are Mangaluru and Tumakuru, Karnataka, India.

The website should solve the problem of students struggling to find flexible jobs that fit their college schedules.

User Types

1. Job seekers / students
2. Employers / job providers
3. Platform administrators

Pages and Features

1. Homepage
- Professional landing page with Find My Work branding
- Tagline: Find Flexible Jobs. Earn While You Learn.
- Search bar for jobs by city and category
- Browse jobs button
- Post a job button
- Featured job listings
- How Find My Work works section
- Benefits for students and employers
- Responsive navigation and footer

2. Job Search Page
- Search and filter jobs
- City selection: Mangaluru or Tumakuru
- Categories: Catering, waiter, wedding helper, event decoration, delivery, retail, office assistant and other temporary jobs
- Filter by evening, weekend, one-day and flexible shifts
- Display job title, employer, pay, hours, location and date
- Job details page with Apply button

3. Student / Job Seeker
- Signup and login
- Profile with name, skills, preferred city, availability and experience
- Browse jobs
- Apply for jobs
- Track applications with Pending, Shortlisted, Accepted and Rejected statuses
- View application history
- Manage profile

4. Employer Dashboard
- Employer signup and login
- Business profile
- Post a job with title, description, city, location, date, working hours, pay, number of workers required and payment date
- View applicants
- Accept or reject applicants
- Manage posted jobs
- Mark jobs completed

5. Admin Dashboard
- Manage job seekers and employers
- Verify employers
- Approve, remove or flag suspicious job posts
- View reported jobs
- Manage categories and cities
- Dashboard statistics

6. Design
- Modern startup-style UI
- Professional navy blue and teal color theme
- Clean cards, rounded corners and readable typography
- Mobile-first responsive design
- Easy to use on low-performance Android phones
- English initially, with structure for Kannada language support
- Simple navigation suitable for college students

7. Technical Requirements
- Use React and TypeScript
- Use Supabase for authentication, database and backend
- Set up role-based access for job seekers, employers and admins
- Protect private user information
- Create proper database relationships between users, employers, jobs and applications
- Use realistic sample listings only for demonstration
- Include form validation, loading states and error handling
- Make buttons and forms functional, not just decorative
- Do not expose private contact information publicly
- Prevent unauthorized users from editing or deleting jobs

Important Instructions
First create a complete frontend prototype with all pages and navigation.
Then implement Supabase integration and authentication.
Build the website in stages and explain what has been completed and what needs to be done next.
Do not build a static landing page only. The goal is a functional student part-time job marketplace that can eventually be used by real people in Karnataka.

Later additions from the user:
"page must be priotized to students and the employer who gives his profile must be visible to studeent and page may get also woman friendly works and their privacy must important"
The admin dashboard should show how many people use the site: separate registered students, employers, and visitors, and show how those counts change over time.

## Locked
- Name: Find My Work (user: "name shuold be as find my work"), replacing the earlier name WorkConnect Karnataka.
- Theme: navy blue and teal, clean cards, rounded corners, mobile-first, light enough for low-end Android phones (user's spec).
- Student-first (user: "page must be priotized to students"): the homepage leads with the city/category search and one big "Find jobs" button plus quick chips (Evening, Weekend, One-day, Women-friendly). Posting a job is a small secondary link, "Hiring? Post a job", not an equal hero button.
- Public employer profiles (user: "the employer who gives his profile must be visible to studeent"): every job card and job detail links to the employer's profile page, which shows business name, a "Verified by Find My Work" badge, area only (no exact address, no phone), jobs posted, student rating, pays-on-time record, about, workplace tags, open jobs, student reviews shown with first name and last initial only, and a "Report employer" link.
- Women-friendly jobs (user: "page may get also woman friendly works"): a Women-friendly filter on search, a Women-friendly tag on job cards and details, a Women-friendly jobs section on the homepage, and a "Safety & privacy" box on job details (e.g. women supervisor on site, public venue, daytime hours).
- Privacy (user: "their privacy must important"): details are public in one direction only. Employers are visible to students, but students are not visible to the public. A student's phone, email and full name reach an employer only after that employer accepts the student. No public student profiles or photos. A homepage strip says "Your phone number stays private until you're hired". Every job and employer has a report option. Enforce all of this with database access rules, not only in the UI.
- Admin dashboard: counts registered students and employers from their account role (each account has one role and a signup date) and counts visitors (people without accounts) separately. Shows stats for students, employers (with how many are awaiting verification), live jobs and weekly applications, a visitors figure, a split by city, a weekly signups chart by group, a "Needs attention" list (employers to verify, reported jobs, women-friendly tags to check) and recent activity. Remember that a visitor who signs up still counts in visitors too.
- Screens drawn in chat (attached, mobile 393 wide unless noted): Homepage, Job search, Job details, Employer profile, My applications (tabs Active / History, status tags, employer contact shown only on Accepted), Admin dashboard (desktop). These are grey wireframes, so take the structure from them, not the look.

## Open
- Who sets the Women-friendly tag. The user hasn't decided; a suggestion was that the employer ticks it, an admin checks it, and student reports can remove it.
- Visual design details within navy/teal, the employer dashboard layout and the signup/login screens. No screens were drawn for these.
- How visitors are counted: use the app's own anonymous visit tracking, or another approach that works in the dashboard.
- Data model, architecture, every state (loading, empty, errors), accessibility, desktop layouts for the mobile screens, and the Kannada-ready text structure.

Build a real working app, not a clickable prototype. The screen and kit files show layout, content and look (a wireframe's, structure only) and are never code to copy.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mangaluru-tumakuru-shift-match.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/01d2699c-2d4f-46b3-8b5c-f3d3ae08547b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
