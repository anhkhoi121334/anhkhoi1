#!/usr/bin/env python3
"""
WhisperLive Server - Real-time speech recognition using OpenAI's Whisper model
"""

import asyncio
import json
import logging
import wave
from typing import Dict, Any
import numpy as np
import sounddevice as sd
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from whisper_live import WhisperLive

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class WhisperLiveServer:
    def __init__(self):
        self.app = FastAPI(title="WhisperLive Server", version="1.0.0")
        self.active_connections: Dict[str, WebSocket] = {}
        self.whisper_live = None
        self.setup_routes()
        self.setup_cors()
        
    def setup_cors(self):
        """Setup CORS middleware"""
        self.app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )
    
    def setup_routes(self):
        """Setup API routes"""
        
        @self.app.get("/")
        async def root():
            return {
                "message": "WhisperLive Server",
                "version": "1.0.0",
                "status": "running"
            }
        
        @self.app.get("/health")
        async def health_check():
            return {"status": "healthy"}
        
        @self.app.websocket("/ws/{client_id}")
        async def websocket_endpoint(websocket: WebSocket, client_id: str):
            await self.handle_websocket(websocket, client_id)
    
    async def handle_websocket(self, websocket: WebSocket, client_id: str):
        """Handle WebSocket connections for real-time transcription"""
        await websocket.accept()
        self.active_connections[client_id] = websocket
        
        try:
            # Initialize WhisperLive for this connection
            whisper_live = WhisperLive(
                model_name="base",  # You can change to "tiny", "small", "medium", "large"
                device="cpu",       # Change to "cuda" if you have GPU
                compute_type="int8" # Use "float16" for better accuracy
            )
            
            logger.info(f"Client {client_id} connected. Starting transcription...")
            
            # Send initial connection message
            await websocket.send_text(json.dumps({
                "type": "connection",
                "message": "Connected to WhisperLive server",
                "client_id": client_id
            }))
            
            while True:
                try:
                    # Receive audio data from client
                    data = await websocket.receive_bytes()
                    
                    # Process audio with WhisperLive
                    audio_array = np.frombuffer(data, dtype=np.float32)
                    
                    # Get transcription
                    result = whisper_live.transcribe(audio_array)
                    
                    if result and result.text.strip():
                        # Send transcription back to client
                        await websocket.send_text(json.dumps({
                            "type": "transcription",
                            "text": result.text,
                            "confidence": result.confidence if hasattr(result, 'confidence') else None,
                            "timestamp": result.timestamp if hasattr(result, 'timestamp') else None
                        }))
                        
                        logger.info(f"Transcription for {client_id}: {result.text}")
                
                except WebSocketDisconnect:
                    logger.info(f"Client {client_id} disconnected")
                    break
                except Exception as e:
                    logger.error(f"Error processing audio for {client_id}: {e}")
                    await websocket.send_text(json.dumps({
                        "type": "error",
                        "message": str(e)
                    }))
        
        except Exception as e:
            logger.error(f"Error in WebSocket connection for {client_id}: {e}")
        finally:
            if client_id in self.active_connections:
                del self.active_connections[client_id]
            logger.info(f"Client {client_id} connection closed")

def main():
    """Main function to run the server"""
    server = WhisperLiveServer()
    
    # Run the server
    uvicorn.run(
        server.app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )

if __name__ == "__main__":
    main()