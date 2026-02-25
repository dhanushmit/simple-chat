from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict
import json
import datetime
from database import SessionLocal, Message

app = FastAPI()

# Enable CORS for all origins (so any phone/laptop can connect)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# WebSocket Connection Manager
# ==========================================
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room: str):
        await websocket.accept()
        if room not in self.active_connections:
            self.active_connections[room] = []
        self.active_connections[room].append(websocket)
        print(f"[+] New connection in room '{room}'. Total: {len(self.active_connections[room])}")

    def disconnect(self, websocket: WebSocket, room: str):
        if room in self.active_connections:
            if websocket in self.active_connections[room]:
                self.active_connections[room].remove(websocket)
            print(f"[-] Disconnected from room '{room}'. Remaining: {len(self.active_connections[room])}")

    async def broadcast(self, message: str, room: str):
        if room in self.active_connections:
            dead = []
            for connection in self.active_connections[room]:
                try:
                    await connection.send_text(message)
                except Exception:
                    dead.append(connection)
            for d in dead:
                self.active_connections[room].remove(d)

manager = ConnectionManager()

# ==========================================
# REST: Get message history for a room
# ==========================================
@app.get("/messages/{room}")
def get_messages(room: str):
    db = SessionLocal()
    try:
        msgs = db.query(Message).filter(Message.room == room).order_by(Message.timestamp.asc()).all()
        # Manually serialize to JSON-safe dict
        result = []
        for m in msgs:
            # Convert naive UTC from DB to a timestamp
            ts = int(m.timestamp.replace(tzinfo=datetime.timezone.utc).timestamp())
            
            result.append({
                "id": m.id,
                "room": m.room,
                "sender": m.sender,
                "text": m.text,
                "timestamp": ts
            })
        return result
    finally:
        db.close()

# ==========================================
# WebSocket: Live messaging
# ==========================================
@app.websocket("/ws/{room}")
async def websocket_endpoint(websocket: WebSocket, room: str):
    await manager.connect(websocket, room)
    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)

            # Save to SQL database (new session per message)
            db = SessionLocal()
            try:
                now = datetime.datetime.now(datetime.timezone.utc)
                new_msg = Message(
                    room=room,
                    sender=message_data.get('sender', 'Unknown'),
                    text=message_data.get('text', ''),
                    timestamp=now.replace(tzinfo=None) 
                )
                db.add(new_msg)
                db.commit()

                payload = {
                    "id": new_msg.id,
                    "sender": new_msg.sender,
                    "text": new_msg.text,
                    "timestamp": int(now.timestamp()),
                    "room": room
                }
            finally:
                db.close()

            # Broadcast to ALL users in the room (including sender for confirmation)
            await manager.broadcast(json.dumps(payload), room)

    except WebSocketDisconnect:
        manager.disconnect(websocket, room)
    except Exception as e:
        print(f"WebSocket Error: {e}")
        manager.disconnect(websocket, room)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
