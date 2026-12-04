What's for Dinner?

A full-stack meal planning web application built for CSCI 480 Capstone I. 

Project Description: This application allows family members to log in and view the weekly dinner plan. The admin (main user) can add recipes and assign meals to specific days of the week, which are permanently saved to a database. Regular users can view the plan and request meals, while the admin has full control over the database.


Frontend: HTML5, CSS3, Vanilla JavaScript
Backend: Node.js, Express, CORS

Database: PostgreSQL

How to run project locally:
Step 1: Ensure PostgreSQL is installed and running on your computer.
Step 2: Create a database named `postgres`.
Step 3: Create the following tables
   * `users` (columns: username, password, role)
   * `recipe` (columns: id, title)
   * `meal_plan` (columns: day_name, meal_title)
Step 4: Add a test admin user into the `users` table.

Backend Setup: Open a terminal and navigate to the project folder.
Install the required Node dependencies:
   `npm install express pg cors`
Start the server:
   `node server.js` - link provided in my slides
   *(The server will run on http://localhost:3000)*

Frontend Setup
Open `login.html` in browser or live server extention 
Log in using admin credentials from database 

Known Issues 

Passwords: Currently stored in plain text
Images: Are not saved in database 
User Requests: User can request a meal but requests are not yet saved to database
Security: Admin routes are protected on the client side but requrie server side authentication in the future 


Acknowledgements
This project utilizes the following open-source libraries:
Express - Backend web framework.
pg - PostgreSQL database connection pool.
cors - Cross-Origin Resource Sharing middleware.
