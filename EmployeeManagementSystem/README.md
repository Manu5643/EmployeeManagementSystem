# PeopleDesk — Employee Management System

A responsive Employee Management System built with HTML, CSS and vanilla JavaScript. It starts with 110 sample employee records and supports creating, viewing, updating, searching, filtering, deleting and exporting employee data.

## Features

- 110 sample employee records generated on first launch
- Add new employee records
- Edit employee details
- Delete employee records with confirmation
- Search by name, email, employee ID, department or job title
- Filter by department and employment status
- Pagination (10 records per page)
- Dashboard statistics
- Export all employee records to CSV
- Browser `localStorage` persistence
- Responsive desktop, tablet and mobile layout
- Basic form validation and duplicate-email prevention

## Technology

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Browser localStorage

## Run locally

No package installation or API key is required.

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. The first launch creates 110 demonstration employee records.

## Project structure

```text
EmployeeManagementSystem/
├── index.html
├── styles.css
├── script.js
├── README.md
└── .gitignore
```

## Data and limitations

- This is a frontend demonstration. Employee records are saved in the current browser using localStorage.
- Data is not synchronized across devices or users.
- Clearing browser site data may remove saved employee records.
- There is no authentication, server-side database, role-based access control or production-grade personal-data protection.
- The 110 initial records are fictional sample data. Do not enter real employee personal information into this demo.

## Git workflow example

```bash
git init
git add .
git commit -m "chore: initialize employee management app"

git switch -c feature/employee-list
git add .
git commit -m "feat: display employee directory"
git push -u origin feature/employee-list
```

Create a Pull Request on GitHub from `feature/employee-list` into `main`, review it, and merge it.

## License

For educational use.
