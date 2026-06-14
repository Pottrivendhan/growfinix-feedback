Growfinix Feedback Form

A full-stack feedback collection system with file uploads, MongoDB storage, and an admin dashboard for exporting data to CSV/Excel.

Task 3 — Feedback Form Submission (Frontend + Backend)


🌐 Live Demo

PageURLFeedback Formhttps://growfinix-feedback.onrender.comAdmin Dashboardhttps://growfinix-feedback.onrender.com/adminDownload CSVhttps://growfinix-feedback.onrender.com/feedback/export/csvDownload Excelhttps://growfinix-feedback.onrender.com/feedback/export/excel


⚠️ Free Render instances spin down after inactivity — the first request may take ~50 seconds to wake up.




✨ Features


Responsive feedback form (name, email, message, optional file attachment)
Client-side and server-side validation
Input sanitisation to prevent XSS
Rate limiting on submissions
File uploads (jpg, png, gif, pdf — max 5MB) via Multer
Data persisted in MongoDB Atlas
Admin dashboard to view all submissions
Export all feedback as CSV or Excel (.xlsx)



🛠️ Tech Stack


Frontend: HTML5, CSS3, Vanilla JavaScript
Backend: Node.js, Express.js
Database: MongoDB Atlas (Mongoose)
File Uploads: Multer
Excel Export: ExcelJS
Hosting: Render



📁 Project Structure

growfinix-feedback/
├── index.html       # Feedback form (frontend)
├── admin.html        # Admin dashboard
├── server.js          # Express server & API routes
├── package.json
├── .env               # Environment variables (not committed)
├── .gitignore
└── uploads/           # Uploaded attachments (not committed)


⚙️ Local Setup

1. Clone the repository

bashgit clone https://github.com/Pottrivendhan/growfinix-feedback.git
cd growfinix-feedback

2. Install dependencies

bashnpm install

3. Create a .env file

envMONGO_URI=your_mongodb_connection_string
PORT=3000

4. Run the server

bashnpm start

5. Open in browser

http://localhost:3000


📡 API Endpoints

MethodEndpointDescriptionGET/Feedback formPOST/feedbackSubmit feedback (multipart/form-data)GET/feedbackGet all submissions (JSON)GET/feedback/export/csvDownload all feedback as CSVGET/feedback/export/excelDownload all feedback as ExcelGET/adminAdmin dashboard

Sample request — POST /feedback

Content-Type: multipart/form-data

name: Jane Doe
email: jane@example.com
message: Great work!
attachment: (file, optional)

Sample response — 201 Created

json{
  "status": 201,
  "message": "Thank you!",
  "data": {
    "_id": "6a1d0b1d6c364503d1c1ac25",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "message": "Great work!",
    "filename": "1780288285272-sample-feedback.pdf",
    "timestamp": "2026-06-01T04:31:25.276Z"
  }
}

Error response — 400 Bad Request

json{
  "status": 400,
  "message": "All fields required"
}


🔒 Security


All inputs sanitised to prevent XSS
File uploads restricted to jpg, png, gif, pdf — max 5MB
Rate limiting to prevent spam submissions



🗃️ Database Schema

js{
  name:      String,   // required
  email:     String,   // required
  message:   String,   // required
  filename:  String,   // optional, null if no attachment
  timestamp: Date       // auto-generated
}


🚀 Deployment

Deployed on Render:


Build Command: npm install
Start Command: node server.js
Environment Variables: MONGO_URI, PORT
MongoDB Atlas Network Access set to 0.0.0.0/0 to allow Render's servers to connect



📋 Roadmap / Next Steps


 Authentication for admin dashboard
 Email notifications on new submissions
 Pagination for large datasets
 Delete/edit submissions from admin panel



🔗 Links


GitHub: https://github.com/Pottrivendhan/growfinix-feedback
Live App: https://growfinix-feedback.onrender.com
Growfinix: https://www.growfinix.in
