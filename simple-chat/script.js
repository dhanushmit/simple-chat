// ==========================================
// 🚀 SWEDHANUSH CHAT — Powered by Supabase
// No Python backend needed!
// ==========================================

const SUPABASE_URL = "https://sgiwjuxqipzsukfptscr.supabase.co";
const SUPABASE_KEY = "sb_publishable_1XX4Yk4sMDbBcTCtsQMOMQ_e3uRFdSa";

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

console.log("SweDhanush Chat Loading...");

// ==========================================
// DOM Elements
// ==========================================
const loginScreen = document.getElementById('login-screen');
const chatScreen = document.getElementById('chat-screen');
const roomIdInput = document.getElementById('room-id');
const joinBtn = document.getElementById('join-btn');
const messagesList = document.getElementById('messages-list');
const messageInput = document.getElementById('message-input');
const otherUserNameEl = document.getElementById('other-user-name');

// ==========================================
// State
// ==========================================
let currentUser = null;
let currentRoom = null;
let realtimeChannel = null;
let renderedIds = new Set();

// ==========================================
// 1. User Selection
// ==========================================
function selectUser(user) {
    currentUser = user;
    document.querySelectorAll('.avatar-option').forEach(el => {
        el.classList.remove('selected');
        if (el.innerText.includes(user)) el.classList.add('selected');
    });
    checkJoinReady();
}

roomIdInput.addEventListener('input', checkJoinReady);

function checkJoinReady() {
    const ready = currentUser && roomIdInput.value.trim().length > 0;
    joinBtn.disabled = !ready;
    joinBtn.style.opacity = ready ? "1" : "0.5";
    joinBtn.style.cursor = ready ? "pointer" : "not-allowed";
}

// ==========================================
// 2. Join Room
// ==========================================
async function joinRoom() {
    currentRoom = roomIdInput.value.trim();
    if (!currentRoom || !currentUser) return;

    // Switch screens
    loginScreen.style.display = 'none';
    chatScreen.style.display = 'flex';
    chatScreen.classList.remove('hidden');

    // Set header name
    const otherUser = currentUser === 'Swetha' ? 'Dhanush' : 'Swetha';
    if (otherUserNameEl) otherUserNameEl.innerText = otherUser;

    renderedIds.clear();
    messagesList.innerHTML = '';

    // Load old messages
    await loadHistory();

    // Subscribe to live new messages
    subscribeRealtime();
}

// ==========================================
// 3. Load History from Supabase (SQL)
// ==========================================
async function loadHistory() {
    const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('room', currentRoom)
        .order('created_at', { ascending: true });

    if (error) {
        console.error("History error:", error.message);
        return;
    }

    data.forEach(msg => {
        if (!renderedIds.has(msg.id)) {
            renderedIds.add(msg.id);
            displayMessage(msg, msg.sender === currentUser ? 'sent' : 'received');
        }
    });

    scrollToBottom();
}

// ==========================================
// 4. Realtime Subscription (Live Messages)
// ==========================================
function subscribeRealtime() {
    // Remove old subscription if any
    if (realtimeChannel) {
        supabase.removeChannel(realtimeChannel);
    }

    realtimeChannel = supabase
        .channel(`room-${currentRoom}`)
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `room=eq.${currentRoom}`
            },
            (payload) => {
                const msg = payload.new;
                // Only show if not already rendered (avoid self-duplicate)
                if (!renderedIds.has(msg.id)) {
                    renderedIds.add(msg.id);
                    const type = msg.sender === currentUser ? 'sent' : 'received';
                    displayMessage(msg, type);
                    scrollToBottom();
                }
            }
        )
        .subscribe((status) => {
            console.log("Realtime status:", status);
        });
}

// ==========================================
// 5. Send Message → Save to Supabase
// ==========================================
async function sendMessage() {
    const text = messageInput.value.trim();
    if (!text) return;

    messageInput.value = '';
    messageInput.focus();

    const { error } = await supabase
        .from('messages')
        .insert([{
            room: currentRoom,
            sender: currentUser,
            text: text
        }]);

    if (error) {
        console.error("Send error:", error.message);
        alert("Message not sent! Check connection.");
        messageInput.value = text; // restore
    }
    // Message will appear via realtime subscription automatically
}

function handleEnter(e) {
    if (e.key === 'Enter') sendMessage();
}

// ==========================================
// 6. Manual Refresh
// ==========================================
window.refreshChat = async function () {
    messagesList.innerHTML = '';
    renderedIds.clear();
    await loadHistory();

    const icon = document.querySelector('.refresh-btn i');
    if (icon) {
        icon.style.transition = "transform 0.5s";
        icon.style.transform = "rotate(360deg)";
        setTimeout(() => icon.style.transform = "rotate(0deg)", 500);
    }
};

// ==========================================
// 7. Display Message
// ==========================================
function displayMessage(msg, type) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type}`;

    let timeStr = "Now";
    try {
        const d = new Date(msg.created_at);
        timeStr = `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    } catch (e) { }

    const tickHtml = type === 'sent' ? `<i class="ph-fill ph-check tick-icon"></i>` : '';

    msgDiv.innerHTML = `
        <div class="msg-bubble">
            ${msg.text}
            <div class="msg-meta">
                <span class="msg-time">${timeStr}</span>
                ${tickHtml}
            </div>
        </div>
    `;

    messagesList.appendChild(msgDiv);
}

function scrollToBottom() {
    messagesList.scrollTop = messagesList.scrollHeight;
}

// ==========================================
// 8. Leave Room
// ==========================================
function leaveRoom() {
    if (realtimeChannel) {
        supabase.removeChannel(realtimeChannel);
        realtimeChannel = null;
    }

    chatScreen.style.display = 'none';
    chatScreen.classList.add('hidden');
    loginScreen.style.display = 'flex';
    loginScreen.classList.remove('hidden');

    currentRoom = null;
    messagesList.innerHTML = '';
    renderedIds.clear();
    checkJoinReady();
}

console.log("SweDhanush Ready ✅");
