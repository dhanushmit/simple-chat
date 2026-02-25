# SweDhanush Chat (SQL + Python Version) 🚀

This is an upgraded version of the chat app that uses a **Python (FastAPI) Backend** and an **SQL (SQLite) Database** for permanent message history across devices!

## How to Run Locally

1.  **Start the Backend**:
    -   Go to the `simple-chat` folder.
    -   Double-click the **`START_BACKEND.bat`** file.
    -   A black window will open. **Keep it open** while you chat!

2.  **Open the Webpage**:
    -   Open `index.html` in your browser.
    -   You can now chat, and your messages will be saved in the `chat.db` database file!

## Features
- **Permanent History**: Messages are saved in a SQL database.
- **Real-time**: Uses WebSockets for instant messaging.
- **Python Backend**: Robust and scalable.

## Note on Netlify
Since this version uses a Python backend, it **cannot** be hosted on Netlify alone (as Netlify only hosts static files). You can run it locally on your computer, or host the backend on services like **Render**, **Railway**, or **PythonAnywhere**.
