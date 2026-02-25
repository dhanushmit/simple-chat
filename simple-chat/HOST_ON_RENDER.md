# How to Host SweDhanush Chat (Full Stack) 🚀

Since we added a Python backend for Live Chat, you need to host two parts. Both are free!

### Part 1: Host the Backend (Render.com)
1.  Create a free account on [Render.com](https://render.com).
2.  Connect your **GitHub repository** (upload this folder to GitHub first).
3.  Click **New +** -> **Web Service**.
4.  Render will find your `render.yaml` automatically.
5.  Wait for it to deploy. It will give you a link (e.g., `swedhanush-backend.onrender.com`).
6.  **Important**: If your link is different, open `index.html` and update the `BACKEND_DOMAIN` on line 625 to match your new link.

### Part 2: Host the Frontend (Netlify Drop)
1.  Go to [Netlify Drop](https://app.netlify.com/drop).
2.  Drag and drop these 3 files onto the page:
    *   `index.html`
    *   `style.css` (if you use it)
    *   `script.js` (if you use it)
    *(Actually, dragging the whole `simple-chat` folder is best!)*

---

### 💡 Why this is better:
-   **Live on Phones**: Once you do this, you can send the Netlify link to anyone, and it will work on their phone!
-   **Permanent**: Messages are saved in a database, so they won't disappear when you close the tab.
-   **No Computer Needed**: After hosting, you don't even need to keep your laptop on. The server stays alive 24/7!

**Note**: Since it's a free server, it might take 30 seconds to "wake up" the first time you open it each day. Just wait for the "Online" status!
