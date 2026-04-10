**HOTEL MANAGEMENT SYSTEM**

Welcome to the Hotel Management System, a full-stack web application designed for seamless hotel operations, including room bookings and guest management. This project utilizes a mock backend and a custom server to handle data persistence.


**🚀 Getting Started**

To ensure all functions (like login and booking) work correctly, you must start the database and the backend server before opening the webpage.


**📋 Prerequisites**

Make sure you have Node.js installed on your computer.


**🛠️ Execution Steps**

Open two separate terminal/command prompt windows and run the following commands:

Start the Database (JSON Server):


Bash

npx json-server --watch db.json

This runs the database on port 3000 (default).


Start the Backend Server:


Bash

node server.js

This activates your custom logic and API routes.


Go Live:

Now, you can open your index.html file using Live Server in VS Code or simply double-click the file to view the application.


**💻 About the Project**

Core Features

Guest Management: Add, update, and track guest records efficiently.

Real-time Booking: A dynamic interface to manage room availability.

Authentication System: Secure access for authorized staff.

Persistent Storage: Uses db.json to act as a database, ensuring data remains even after page refreshes.


**Technical Breakdown**

Frontend: Built with HTML5, CSS3, and JavaScript (ES6). It features a responsive UI that adapts to different screen sizes.

Backend: A Node.js environment using server.js to handle requests.

Data Handling: JSON Server provides a full fake REST API to simulate a real-world database environment (Oracle-ready structure).

<img width="380" height="399" alt="image" src="https://github.com/user-attachments/assets/17719b9d-2766-4400-9cad-bfa02459f0c2" />



**📂 Project Structure**

index.html - The main entry point of the website.

style.css - Custom styling for a modern, luxury hotel aesthetic.

script.js - Contains the logic for DOM manipulation and API calls.

db.json - The database file where guest and room data is stored.

server.js - The custom server logic.


**🏗️ Future Enhancements**

Transitioning the mock database to a live Oracle Database.

Integrating a payment gateway for online transactions.

Adding an AI chatbot for guest inquiries.
