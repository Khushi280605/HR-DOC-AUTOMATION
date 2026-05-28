# AntDocs — HR Document Automation Platform

AntDocs is a modern HR Document Automation Platform designed to simplify and automate internal HR workflows.

The platform helps HR teams generate professional company documents instantly using dynamic templates, employee records, automated PDF/DOCX generation, Google Drive storage, and integrated email automation.

The system includes separate dashboards for Admin and HR users with secure approval-based access control.

#  Project Goal

AntDocs is designed to reduce repetitive manual HR documentation work by automating:

* Document Generation
* Employee Data Handling
* Template Workflows
* Email Communication
* Cloud Storage

The platform provides a modern and scalable internal workflow automation system for HR operations.

#  Demo Credentials

## Admin Login

```bash
Email: yadavkhushi7448@gmail.com
Password: khushi28
```

## HR Login

```bash
Email: yadavmayank7449@gmail.com
Password: Mayank101
```
#  Core Features

* Secure Register/Login System
* Admin Approval Workflow
* HR & Admin Dashboards
* Employee Management
* Dynamic Document Generation
* PDF & DOCX Export
* Email Automation
* Dynamic Template Management
* Search & Filter Employees
* Recent Activity Tracking
* Document History Tracking
* Responsive Modern UI


#  User Roles

## 🔹 Admin

Admin has complete access to the platform including:

* User Management
* HR Dashboard Access
* Employee Management
* Document Generation
* Template Management
* Settings Management

### Admin User Management Features

Admin can:

* Approve Users
* Suspend Users
* Reactivate Users

### User Statistics

Admin dashboard displays:

* Total Users
* Approved Users
* Pending Users
* Suspended Users

Only approved users can log in to the platform.


## 🔹 HR User

HR users can:

* Generate Documents
* Manage Employees
* Access Templates
* Send Emails
* Track Generated Documents
* View Dashboard Statistics

HR users cannot access:

* User Management
* Admin Controls


#  Authentication Flow

```bash
Register
   ↓
Pending Admin Approval
   ↓
Admin Approves Account
   ↓
User Login Enabled
   ↓
Dashboard Access
```

If account status is:

* Pending → Login Blocked
* Suspended → Login Blocked
* Approved → Login Allowed


#  Dashboard Overview

After login, users are redirected to the Dashboard.

Dashboard includes:

* Greeting Section
* Total Employees
* Total Documents Generated
* Available Document Types
* Recent Generated Documents
* Recent Employees
* Recent Activity
* Quick Generate Buttons
* Logout Functionality


#  Employee Management

The platform includes a Employee Management System.

### Features

* Add Employee
* Search Employee
* Filter Employees

### Search By

* Name
* Designation
* Department

Employee data is stored and managed dynamically through:

* Google Sheets / CSV
* Frontend Database


#  Supported Document Types

Currently supported documents:

* Offer Letter
* Joining Letter
* Experience Letter
* Internship Certificate
* Payslip
* Invoice

Additional templates can also be uploaded dynamically.


#  Document Generation Flow

```bash
Select Employee
   ↓
Employee Data Auto-Fetched
   ↓
Select Document Type
   ↓
Select Output Format (PDF/DOCX)
   ↓
Generate Document
   ↓
Download / Email / Save
```


# Dynamic Employee Data Fetching

When an employee is selected:

* Name
* Designation
* Department
* Salary
* Joining Date
* Email

are automatically fetched from the employee database.

This removes repetitive manual data entry and speeds up document generation.


#  Dynamic Template System

The platform uses dynamic templates with placeholders.

### Example Placeholders

```txt
{{employee_name}}
{{designation}}
{{salary}}
{{joining_date}}
```

During generation:

* placeholders are replaced automatically
* final document is generated instantly


#  Template Management

Users can upload and manage custom templates.

### Template Features

* Upload Template
* View Template
* Delete Template
* Add New Template Type

Templates are securely stored and managed dynamically.


#  Supported File Formats

Documents can be generated in:

* PDF
* DOCX


#  Email Automation

After generating a document, users can send it directly through email.

### Email Features

* Predefined Email Templates
* Custom Email Editing
* Subject Editing
* Message Editing
* Attachment Support

### Email Flow

```bash
Generate Document
   ↓
Open Email Popup
   ↓
Edit/Use Predefined Message
   ↓
Send Email
```

Generated document is automatically attached to the email.

#  Settings Module

The platform includes configurable company settings.

### Company Information

* Company Name
* Registration Number
* GST Number
* Website
* Company Email
* Phone Number
* Registered Address

#  Document Defaults

Document defaults include:

* Signatory Name
* Designation
* Place
* Default HR Information

These settings are automatically applied to generated documents.


#  HR Profile

HR Profile stores:

* HR Name
* HR Designation
* HR Contact Information

This information appears as the signing authority on generated documents.

This is separate from login credentials.


