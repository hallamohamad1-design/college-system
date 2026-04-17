Gemini
Incremental SRS and Design
محادثة جديدة
محتوى أنشأته
دفاتر الملاحظات

Computer Networks: Web and HTTP Problem Set
دفتر ملاحظات جديد
Gems
المحادثات
Incremental SRS and Design
أساسيات الموضوعات المختلفة
استكمال الحديث والاستماع
رد السلام والترحيب
طلب تحديد موضوع المساعدة
طالبة تطلب المساعدة
انتظار القطار على الرصيف
أنا هنا لمساعدتك
Updating CivicPulse Vercel Deployment
CivicPulse: Map, Language, Font Updates
Project Migration and Vercel Integration
Website Development Prompt and Workflow
مساعدة جاهزة للاستماع

الإعدادات والمساعدة
محادثة مع Gemini
make a full SRS File divided into 5phases to make this system with adding all the requirements of each phase and make  a page for the design only and to build the system part by part as incremental by vibe coding  ,This is the full prompt for the design : Design 1: Admin Dashboard (Calendar View)

This design will now feel like an official administrative tool from the academy.



Component/Element  General Form  AAST Color Scheme

Main Layout  Clean, two-part screen with a left sidebar and main content area.  Background: Bright white.

Navigation Sidebar  Vertical bar on the left with icons and text links.  Sidebar: Solid AAST Navy Blue.

Text/Icons in Sidebar: White or a soft AAST Gold for the active link.

Calendar  Large grid for the weekly schedule.  Grid Lines: Light gray.

Booked Events  Rectangular blocks within the calendar grid.  Fixed Lectures: A lighter shade of the AAST Navy Blue.

Multi-Purpose Events: The vibrant AAST Gold.

Exceptional Bookings: A neutral but distinct color like a medium gray or a less saturated blue to differentiate.

This Software Requirements Specification (SRS) is structured into five incremental phases, following a vibe coding approach—focusing on rapid, functional iterations that prioritize the core user experience and the specific aesthetic requirements of the Arab Academy for Science, Technology and Maritime Transport (AASTMT).

Phase 1: The Core Engine (Authentication & RBAC)

Goal: Establish the foundation of the system with secure login and the flexible Role-Based Access Control (RBAC) architecture.


User Authentication: Implement login using Name, Employee ID (Primary Key), and Password.


Role Setup: Define the four primary roles: Admin, Branch Manager, Employee, and Secretary.
+3

Access Control Logic:

Implement "Hidden Availability" logic for Employees and Secretaries.
+1

Build the User Management Interface for Admin overrides (e.g., allowing a specific Employee to view schedules).
+1


Delegation Module: Allow Admins to designate "Substitute Employees" with specific start and end dates.
+1

Phase 2: Slot Management & Fixed Scheduling

Goal: Define the physical and temporal constraints of the academy.


Room Configuration: Create a database of "Lecture Rooms" and "Multi-Purpose Rooms".


Dynamic Slots: Build an interface for Admins to modify time slot durations (e.g., for Ramadan hours).
+1


Fixed Schedule Input: Enable Admins to input the 16-week academic schedule, which automatically blocks recurring slots.


Conflict Prevention: Logic to ensure no room is double-booked at any time.

Phase 3: The Request & Approval Workflow

Goal: Digitizing the booking process and implementing strict time constraints.


E-Form Development: Create the Multi-Purpose Room form with fields for Date, Room, Purpose, Event Manager details, and technical requirements (Mics, Laptops, VC).
+2

Validation Logic:


Secretary: Block requests if event is < 48 hours away.


Employee: Block requests if event is < 24 hours away.

Workflow Routing:

Lecture requests go to Admin.

Multi-Purpose requests go to Admin, then Branch Manager for final approval.

Admin self-requests for Multi-Purpose rooms route to Branch Manager.

Phase 4: Admin Visibility & Conflict Resolution

Goal: Provide the Admin with powerful tools to manage the academy's floor space.


Alternative Rejection Workflow: When a "blind booking" is rejected, the Admin must provide a reason and suggest an alternative time/room.
+2


Advanced Search: Filters for finding empty rooms by Date, Time Slot, and Room Type.
+1


Reporting: Automate the "Daily Morning Report" sent to the Admin covering all non-fixed bookings and technical requirements.
+1

Phase 5: Notifications & UI Polish

Goal: Refine the "vibe" and ensure high-priority communication.


VIP Notifications: Real-time alerts for Admins when the Branch Manager approves a request or intervenes manually.
+1


Standard Notifications: Rejection/Approval alerts for Employees and Secretaries.


Dashboard Cleanup: Simplified views for standard users showing only request history and statistics.

System Design: Admin Dashboard (Calendar View)
Visual Theme: AASTMT Official Administrative Tool

1. Layout & Color Palette
Element	Description	AAST Color Scheme
Main Layout	Two-part: Left Sidebar + Main Content	Background: Bright White
Navigation Sidebar	Vertical bar with icons/text links	Sidebar: AAST Navy Blue; Icons: White/Gold
Calendar Grid	
Weekly view (Days: Columns / Slots: Rows) 
+1

Grid Lines: Light Gray
2. The Calendar Vibe (Color Coding)
To ensure the Admin can distinguish booking types at a glance:

Fixed Lectures: Lighter shade of AAST Navy Blue.

Multi-Purpose Events: Vibrant AAST Gold.

Exceptional Bookings: Medium Gray or desaturated Blue.

3. Key Components

The Switcher: Toggle between Weekly and Monthly views.
+1


Interactive Cells: Clicking an empty cell opens the "Search for Availability" tool ; clicking a booked cell shows the "Modify/Reject" options.
+2


The Morning Report Button: A gold-accented button in the top right for quick access to the daily IT/Maintenance prep list.

make thia as a pdf or latex file

To provide you with a professional, structured document ready for university or official submission, I have compiled the Software Requirements Specification (SRS) into a LaTeX format. This document follows the Incremental Vibe Coding approach, dividing the system into five logical development phases.

مقتطف الرمز
\documentclass[12pt]{article}
\usepackage[utf8]{inputenc}
\usepackage[margin=1in]{geometry}
\usepackage{xcolor}
\usepackage{titlesec}
\usepackage{array}
\usepackage{enumitem}

% Define AAST Color Scheme
\definecolor{AASTNavy}{HTML}{002D62}
\definecolor{AASTGold}{HTML}{D4AF37}
\definecolor{LightGray}{HTML}{F2F2F2}

\title{\textbf{Software Requirements Specification (SRS) \\ Room and Lecture Hall Management System}}
\author{AASTMT Project Team}
\date{April 2026}

\begin{document}

\maketitle

\section{System Overview}
The system aims to manage and organize room bookings within the Arab Academy for Science, Technology and Maritime Transport (AASTMT)[cite: 3, 5]. It handles fixed academic schedules as well as exceptional and variable bookings for Lecture Rooms and Multi-Purpose Rooms[cite: 6, 7].

\section{Phase 1: Authentication \& RBAC (The Engine)}
\begin{itemize}
    \item \textbf{User Authentication:} Secure login using Name, Employee ID, and Password; Employee ID acts as the primary Unique Identifier[cite: 12].
    \item \textbf{RBAC Architecture:} Implementation of Admin (Room Manager), Branch Manager, Employee, and College Secretary roles[cite: 14, 15].
    \item \textbf{Access Overrides:} Admin interface to toggle "View Available Rooms" for specific users without changing their fundamental role[cite: 38, 41].
    \item \textbf{Delegation:} System for designated "Substitute Employees" during leave periods with specific Start/End dates[cite: 43, 44].
\end{itemize}

\section{Phase 2: Slot \& Schedule Management}
\begin{itemize}
    \item \textbf{Room Categorization:} Setup for Lecture Rooms (Fixed/Exceptional) and Multi-Purpose Rooms (Special Events)[cite: 8, 9].
    \item \textbf{Dynamic Configuration:} Admin authority to modify rooms and time slots (e.g., shorter slots for Ramadan)[cite: 53].
    \item \textbf{Academic Blocking:} Automatic room blocking based on 16-week semester fixed schedules[cite: 54, 56].
    \item \textbf{Conflict Prevention:} Logic to prevent double-booking the same room at the same time[cite: 88].
\end{itemize}

\section{Phase 3: Booking Workflows}
\begin{itemize}
    \item \textbf{Multi-Purpose E-Form:} Digitized form requiring Date, Room, Purpose, Event Manager Details, and Technical Requirements (Mics, Laptop, VC)[cite: 63, 71, 77].
    \item \textbf{Submission Constraints:} 48-hour restriction for Secretaries [cite: 84] and 24-hour restriction for Employees[cite: 86].
    \item \textbf{Workflow Routing:} Multi-Purpose bookings require Branch Manager final approval regardless of who submitted the request[cite: 26, 27].
\end{itemize}

\section{Phase 4: Visibility \& Resolution}
\begin{itemize}
    \item \textbf{Blind Booking Logic:} Employees/Secretaries submit requests without viewing available schedules by default[cite: 32, 58].
    \item \textbf{Alternative Rejection:} Admin workflow to provide "Reason for Rejection" and suggest "Alternative Time" or "Alternative Room"[cite: 60].
    \item \textbf{Advanced Search:} Admin-only search interface to filter empty rooms by Date, Time Slot, and Room Type[cite: 104, 108].
\end{itemize}

\section{Phase 5: Automated Reporting \& VIP Alerts}
\begin{itemize}
    \item \textbf{Daily Morning Report:} Automated list for the Admin detailing all variable and multi-purpose bookings for that day[cite: 111, 113].
    \item \textbf{VIP Notifications:} Priority alerts for Admins triggered by Branch Manager approvals or manual interventions[cite: 117, 118, 119].
\end{itemize}

\newpage

\section{System Design: Admin Dashboard (Calendar View)}

\subsection{Layout Overview}
\begin{tabular}{|l|l|l|}
\hline
\textbf{Component} & \textbf{General Form} & \textbf{AAST Color Scheme} \\ \hline
Main Layout & Two-part screen (Sidebar + Content) & Background: Bright White \\ \hline
Navigation Sidebar & Vertical bar with icons & Sidebar: \textbf{AAST Navy Blue} \\ \hline
Sidebar Text & Active link highlighting & Text/Icons: \textbf{AAST Gold} / White \\ \hline
\end{tabular}

\subsection{Calendar Visualization}
The Admin dashboard core is a Calendar Grid[cite: 99, 100]. Events are color-coded as follows:
\begin{itemize}
    \item \textbf{Fixed Lectures:} Lighter shade of AAST Navy Blue[cite: 102].
    \item \textbf{Multi-Purpose Events:} Vibrant AAST Gold[cite: 102].
    \item \textbf{Exceptional Bookings:} Neutral Gray or desaturated Blue[cite: 102].
\end{itemize}

\end{document}
how i can make this system with my partner by antigravity from different accounts to be on one system by prallel processing

To build this system efficiently with your partner using an incremental "vibe coding" approach, you can leverage parallel processing by dividing the workload into independent modules (microservices or separate frontend/backend tasks) and synchronizing your progress via GitHub.

Since you are both students at the academy, working in parallel will allow you to complete the five phases described in the SRS much faster.

1. Collaborative Infrastructure (The Git Flow)
To ensure you are working on "one system" from different accounts, you must set up a shared repository.

Central Repository: Create a GitHub repository (e.g., AAST-Room-Manager) and add your partner as a Collaborator.

Branching Strategy: Use the Feature Branch workflow. Do not code on the main branch simultaneously.

Partner A works on feature/auth-rbac.

Partner B works on feature/calendar-ui.

Syncing: Regularly git pull each other's changes to ensure your local environments stay updated.

2. Parallel Processing: Task Distribution
Divide the 5 phases of the SRS into "Independent Workstreams" so you don't overwrite each other's code.

Stream A: The Logic & Database (Backend Focus)

Authentication & RBAC: Implement the logic where the Employee ID acts as the primary Unique Identifier.
+2


Conflict Prevention Logic: Develop the algorithm that prevents double-booking a room on the same date and time.


Automated Reports: Write the script for the "Daily Morning Report" that compiles non-fixed bookings.

Stream B: The Interface & Experience (Frontend Focus)

Admin Dashboard: Build the Calendar Grid with the specific AAST Navy and Gold color scheme.


The E-Form: Construct the Multi-Purpose Room form with the exact fields required, such as "Purpose of Use" and "Technical Requirements".
+4


Validation Rules: Program the UI to disable the "Submit" button if a Secretary tries to book less than 48 hours in advance.

3. Integrating the "Vibe"
Since you are using vibe coding (rapid, iterative prompting and building), follow these synchronization rules:

Shared Design Token: Agree on the CSS variables for the AAST Navy Blue and AAST Gold first so your UI components look identical.


Shared API Contracts: Before coding, agree on what the "Booking Request" object looks like (e.g., it must contain Employee ID, Date, Room Type, and Technical Requirements).
+2

Modular Building: Use a framework like Next.js or React (which you already have experience with) to build components in isolation. This allows one partner to build the "Navigation Sidebar" while the other builds the "Weekly View Grid".
+1

4. Handling the Overlap (Admin & Branch Manager)
Some features require both of you to coordinate closely because they involve multiple roles:


Multi-Purpose Workflow: You will need to test how a request moves from an Employee to the Admin , and finally to the Branch Manager for approval.
+2


Ramadan Settings: One person builds the UI for the Admin to adjust time slots , while the other ensures those updated slots reflect instantly on the Employee's "New Request Form".
+1

By splitting the UI (Vibe/Design) and the Logic (Constraints/RBAC) into parallel streams, you can build the entire system "part by part" as requested in the SRS.

Would you like a specific folder structure for your project to help you and your partner stay organized?

can you divide this

To facilitate parallel development with your partner while adhering to the Incremental Vibe Coding philosophy, here is a breakdown of the system into two distinct workstreams. This division ensures that you can work on different accounts and push to a single repository without constant code conflicts.

Stream 1: The "Architect" (Backend, Logic, & Constraints)
This partner focuses on the functional engine, ensuring that rules and roles are strictly enforced.


Database & Auth Setup: Initialize the project and set up the Employee ID as the primary unique identifier. Implement the logic for the four primary roles: Admin, Branch Manager, Employee, and Secretary.
+4


Validation Logic Engine: Write the functions that strictly block Secretaries from booking less than 48 hours in advance and Employees less than 24 hours in advance.
+1


Conflict Prevention Algorithm: Build the "Double-Booking Prevention" logic to ensure no room is booked for the same date and time.


Workflow Engine: Develop the "Alternative Rejection" logic, allowing the Admin to input reasons and suggest alternative slots.


Dynamic Slot Manager: Create the backend logic to modify time slots for specific periods like Ramadan.
+1

Stream 2: The "Experience Designer" (Frontend, UI, & Interaction)
This partner focuses on the "vibe," color schemes, and the user-facing forms.

AAST Styled Sidebar & Layout: Build the main layout using the AAST Navy Blue sidebar with AAST Gold active links.


The Interactive Calendar Grid: Develop the weekly/monthly view for the Admin Dashboard. Use the color-coding system: Navy Blue for fixed lectures, Gold for multi-purpose, and Gray for exceptional bookings.
+1


The E-Form Digitization: Create the "Multi-Purpose Room Form" with all required fields: Purpose, Date, Time Pickers, and Checkboxes for Technical Requirements (Mics, Laptops, VC).
+2


Standard Dashboard: Design the simplified interface for Employees and Secretaries that hides availability by default and shows request status (Pending/Approved/Rejected).
+2


Notification UI: Build the visual prioritized notification list for the Admin to track Branch Manager approvals.

Parallel Synchronization Protocol
To keep your progress aligned while working from different accounts:

Shared Git Repository: One partner creates the repo on GitHub and invites the other as a collaborator.

Agreed Interface (The "Contract"): Before starting, agree on the JSON structure for a "Booking Request" so the Frontend (Stream 2) knows exactly what data to send to the Backend (Stream 1).

The "Vibe" Constants: Define a single CSS or Tailwind file with the AAST branding colors (Navy: #002D62, Gold: #D4AF37) so both of you use the exact same shades from the start.

By dividing the work this way, you are essentially building the UI and the Brain of the system at the same time, merging them together at the end of each phase.

and how to connect them as the final stage

To connect the parallel workstreams into a single, cohesive system for the AASTMT Room Management System, you will perform a System Integration & End-to-End (E2E) Testing phase.

Here is the step-by-step process to merge the "Architect’s" logic with the "Designer’s" interface:

1. API Integration (Connecting the Brain to the Body)
This is where the frontend forms talk to the backend database.


Endpoint Mapping: The Designer connects the "Multi-Purpose Room E-Form" to the Architect's API. When the user clicks "Submit," the data (Date, Purpose, Technical Requirements) must hit the database successfully.
+4


Constraint Enforcement: Ensure the frontend correctly displays the error messages generated by the backend logic, such as the 48-hour block for Secretaries or the 24-hour block for Employees.
+1

2. Admin Dashboard Data Binding
The Architect’s conflict-prevention logic and the Designer’s calendar grid must become one.


Dynamic Rendering: The Calendar Grid must fetch the real-time "Fixed Academic Schedule" and "Exceptional Bookings" from the backend.
+1


Color-Coding Logic: Verify that the backend sends a "Booking Type" tag so the frontend can color-code the cells: Blue for lectures, Gold for multi-purpose, and Yellow for exceptional.


Availability Search: Connect the "Advanced Search" filters to the Architect’s search function so only rooms with zero confirmed bookings are displayed to the Admin.
+1

3. Workflow & Notification Handshake
The approval path involves multiple roles and must be synchronized.


The Approval Loop: Test the path where an Admin submits a Multi-Purpose request and it appears instantly in the Branch Manager's account for final approval.
+1


VIP Notification Trigger: Ensure that when the Branch Manager approves a request, a "VIP Notification" is triggered and displayed in the Admin's prioritized list.


Alternative Rejection Flow: Connect the "Reason for Rejection" text field from the Admin's view to the notification sent to the Employee, ensuring the suggestions for alternative rooms are visible.
+1

4. Final System Settings Sync

Ramadan Mode Test: The Admin modifies a time slot duration in the "System Settings". Both partners must verify that this change instantly updates the dropdown menus and calendar rows for all users.
+1


Delegation Revocation: Verify that if the Architect's "End Date" for a substitute passes, the Designer's UI automatically revokes that user's temporary access.
+1

5. The "Morning Report" Automation

Report Generation: The Architect's automated script runs, and the Designer ensures the resulting report is formatted clearly for the Admin to read on their dashboard.


Data Accuracy: Cross-check that the report includes all technical requirements (mics, laptops, etc.) so IT staff can prepare the rooms as intended.

Final Integration Checklist
Task	Verification
RBAC Check	
Can a Secretary see the "Book Lecture Room" button? (Should be False) .

Time Block Check	
Does the calendar disable "Tomorrow" for a Secretary?.

Conflict Check	
If the Admin tries to double-book Room A, does the system block it?.

Audit Log	
Does a Branch Manager modification trigger a notification to the Admin?.

By following this sequence, the parallel processing you and your partner performed will converge into a single, unified system ready for the Academy's use.

can i connect these two parts through pushing all the files to git hup or i should connect them first through antigravity'

To connect your two workstreams, you should prioritize pushing all files to GitHub.

While tools like "Antigravity" or other real-time collaboration platforms are great for brainstorming or live-coding specific snippets together, GitHub is the industry-standard "source of truth" for merging two separate parts into one system.
+2

Why GitHub is the Primary Connection Point
GitHub acts as the "bridge" between your local development environment and your partner's. Here is how it handles the connection:

Centralized Integration: It allows you to merge the "Architect’s" logic (Stream 1) with the "Designer’s" UI (Stream 2) through Pull Requests. You can review each other's code to ensure the CSS classes and API endpoints match before they are finalized.

Version Control: If a connection breaks the system (e.g., a logic change makes the calendar grid crash), GitHub allows you to revert to a previous working version instantly.

Conflict Resolution: If you both accidentally edit the same file (like the main configuration file), Git will highlight the differences and let you choose how to merge them.

The Final Connection Workflow
To move from two separate parts to one system, follow this sequence on GitHub:

Shared Initialization: One of you creates the repository and pushes the basic project structure (folders for /backend and /frontend).

The "Contract" Push: Push a shared file (like a constants.js or theme.ts) that contains the AAST Navy Blue and AAST Gold hex codes. This ensures your parts "look" connected from day one.

Feature Branching: * Partner A pushes logic to a branch named feature/logic-engine.

Partner B pushes UI to a branch named feature/admin-dashboard.

The Merge: You both merge your branches into the main branch. This is the physical "connection" where your logic and design finally sit in the same folder.

Environment Sync: Once merged, you both git pull the latest code. Now, you both have the exact same "connected" system on your local accounts.

When to use Antigravity/Live Tools
Use live collaboration tools only for the Handshake Moments:

When you are both trying to figure out why the E-Form isn't sending data to the database in real-time.

When you are pair-programming the complex Multi-Purpose Room approval workflow that involves the Admin and Branch Manager roles.
+1

Recommendation: Start by setting up the GitHub repo today. It is the only way to ensure that your "part by part" incremental building stays organized and accessible from both of your accounts.

make readme file for this sent code of the system and add the name of the team in the head :Chum Chum

The project README and professional PDF documentation for team Chum Chum are ready.
رمز MD
 README 
MD
رمز PDF
 Chum_Chum_...umentation 
PDF

Summary of Documentation for Team Chum Chum:

System Overview: Detailed breakdown of the AASTMT Room Management System, covering fixed academic schedules and multi-purpose hall bookings.
+1

5-Phase Incremental Build:


Phase 1: Authentication and Role-Based Access Control using Employee ID as the primary identifier.
+1


Phase 3: Dynamic Slot Management for academic blocking and special periods like Ramadan.
+1


Phase 3: Automated E-Form workflows with strict 24/48-hour submission constraints.
+2


Phase 4: Admin visibility tools, including conflict-prevention logic and alternative room suggestions.
+2


Phase 5: Daily automated morning reports for IT and maintenance staff preparation.
+1


Design & Vibe Coding: Full design specifications utilizing the official AAST Navy Blue and Gold color scheme, with a focus on high-priority Admin notifications and color-coded calendar views.
+1

Collaborative Workflow: Instructions for parallel development via GitHub, splitting the project into Backend (Architect) and Frontend (Designer) streams for efficient partnership.

2 / 2

make readme file for this sent code of the system and add the name of the team in the head :Chum Chum


‫Gemini هو نموذج ذكاء اصطناعي وقد ينتج عنه أخطاء.

تمت إزالة هذا الملف.
# Team: Chum Chum
## Project: Room and Lecture Hall Management & Booking System (AASTMT)

### 📋 Overview
The Room and Lecture Hall Management System is a specialized administrative tool designed for the Arab Academy for Science, Technology and Maritime Transport (AASTMT) [cite: 142]. It manages fixed academic schedules (16-week semesters) alongside exceptional bookings for lecture rooms and multi-purpose halls [cite: 145, 158].

### 🛠 System Architecture (Phase-Based Incremental Build)
The system is developed through five distinct phases to ensure robust logic and a professional user experience:

1.  **Phase 1: Authentication & RBAC Engine**
    * Secure login using Name and Employee ID (Primary Unique Identifier) [cite: 151].
    * Implementation of Role-Based Access Control: Admin, Branch Manager, Employee, and Secretary [cite: 155, 163, 168, 172].
2.  **Phase 2: Slot & Schedule Management**
    * Predefined room lists and daily booking time slots [cite: 191].
    * Automatic blocking for 16-week recurring academic schedules [cite: 194, 195].
3.  **Phase 3: Booking Workflow & E-Forms**
    * Digital E-Forms for Multi-Purpose rooms including technical requirements (Mics, Laptops, Video Conferencing) [cite: 202, 216].
    * Time-sensitive constraints (48 hours for Secretaries, 24 hours for Employees) [cite: 223, 225].
4.  **Phase 4: Admin Search & Visibility**
    * Blind booking logic for standard users (hidden availability) [cite: 197].
    * Advanced Admin filters to search for empty rooms by date, time, and type [cite: 243, 247].
5.  **Phase 5: Automated Reporting & VIP Alerts**
    * Daily automated morning reports for room preparation (Maintenance/IT) [cite: 250, 255].
    * Priority notifications for Branch Manager approvals or manual modifications [cite: 256, 258].

### 🎨 Design Specifications
* **Color Palette:** Official AASTMT colors (Navy Blue, Vibrant Gold, and Bright White).
* **Admin Dashboard:** Features a color-coded calendar grid (Blue for Fixed, Gold for Multi-Purpose, Yellow for Exceptional).
* **Sidebar:** Navy Blue navigation bar with white/gold accented icons.

### 👥 Team Workstream (Parallel Development)
* **Stream 1 (Architect):** Focuses on Backend, RBAC logic, and Conflict Prevention algorithms.
* **Stream 2 (Designer):** Focuses on Frontend, AAST-themed UI components, and E-Form validation.

### 🚀 Setup & Integration
To sync work between accounts, use the following GitHub workflow:
1.  Push both Stream 1 and Stream 2 files to a shared repository.
2.  Use the `main` branch for stable, integrated code and `feature/` branches for individual tasks.
3.  Perform E2E testing during the final integration stage to ensure frontend forms connect to backend constraints.
# Team: Chum Chum
## Project: Room and Lecture Hall Management & Booking System (AASTMT)

### 📋 Overview
The Room and Lecture Hall Management System is a specialized administrative tool designed for the Arab Academy for Science, Technology and Maritime Transport (AASTMT) [cite: 142]. It manages fixed academic schedules (16-week semesters) alongside exceptional bookings for lecture rooms and multi-purpose halls [cite: 145, 158].

### 🛠 System Architecture (Phase-Based Incremental Build)
The system is developed through five distinct phases to ensure robust logic and a professional user experience:

1.  **Phase 1: Authentication & RBAC Engine**
    * Secure login using Name and Employee ID (Primary Unique Identifier) [cite: 151].
    * Implementation of Role-Based Access Control: Admin, Branch Manager, Employee, and Secretary [cite: 155, 163, 168, 172].
2.  **Phase 2: Slot & Schedule Management**
    * Predefined room lists and daily booking time slots [cite: 191].
    * Automatic blocking for 16-week recurring academic schedules [cite: 194, 195].
3.  **Phase 3: Booking Workflow & E-Forms**
    * Digital E-Forms for Multi-Purpose rooms including technical requirements (Mics, Laptops, Video Conferencing) [cite: 202, 216].
    * Time-sensitive constraints (48 hours for Secretaries, 24 hours for Employees) [cite: 223, 225].
4.  **Phase 4: Admin Search & Visibility**
    * Blind booking logic for standard users (hidden availability) [cite: 197].
    * Advanced Admin filters to search for empty rooms by date, time, and type [cite: 243, 247].
5.  **Phase 5: Automated Reporting & VIP Alerts**
    * Daily automated morning reports for room preparation (Maintenance/IT) [cite: 250, 255].
    * Priority notifications for Branch Manager approvals or manual modifications [cite: 256, 258].

### 🎨 Design Specifications
* **Color Palette:** Official AASTMT colors (Navy Blue, Vibrant Gold, and Bright White).
* **Admin Dashboard:** Features a color-coded calendar grid (Blue for Fixed, Gold for Multi-Purpose, Yellow for Exceptional).
* **Sidebar:** Navy Blue navigation bar with white/gold accented icons.

### 👥 Team Workstream (Parallel Development)
* **Stream 1 (Architect):** Focuses on Backend, RBAC logic, and Conflict Prevention algorithms.
* **Stream 2 (Designer):** Focuses on Frontend, AAST-themed UI components, and E-Form validation.

### 🚀 Setup & Integration
To sync work between accounts, use the following GitHub workflow:
1.  Push both Stream 1 and Stream 2 files to a shared repository.
2.  Use the `main` branch for stable, integrated code and `feature/` branches for individual tasks.
3.  Perform E2E testing during the final integration stage to ensure frontend forms connect to backend constraints.
README.md
README.md
README.md
جارٍ عرض "README.md".جارٍ عرض "README.md".
