#!/usr/bin/env python3
"""
WhisperLive Client - Example client for real-time speech recognition
"""

import asyncio
import json
import logging
import sounddevice as sd
import numpy as np
import websockets
from typing import Optional

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class WhisperLiveClient:
    def __init__(self, server_url: str = "ws://localhost:8000/ws", client_id: str = "client_1"):
        self.server_url = server_url
        self.client_id = client_id
        self.websocket: Optional[websockets.WebSocketServerProtocol] = None
        self.sample_rate = 16000
        self.chunk_duration = 1.0  # seconds
        self.chunk_size = int(self.sample_rate * self.chunk_duration)
        
    async def connect(self):
        """Connect to the WhisperLive server"""
        try:
            self.websocket = await websockets.connect(f"{self.server_url}/{self.client_id}")
            logger.info(f"Connected to WhisperLive server as {self.client_id}")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to server: {e}")
            return False
    
    async def send_audio_chunk(self, audio_chunk: np.ndarray):
        """Send audio chunk to server for transcription"""
        if self.websocket:
            try:
                # Convert audio to bytes and send
                audio_bytes = audio_chunk.astype(np.float32).tobytes()
                await self.websocket.send(audio_bytes)
            except Exception as e:
                logger.error(f"Error sending audio chunk: {e}")
    
    async def receive_transcription(self):
        """Receive transcription results from server"""
        if self.websocket:
            try:
                message = await self.websocket.recv()
                data = json.loads(message)
                
                if data["type"] == "transcription":
                    logger.info(f"Transcription: {data['text']}")
                    return data["text"]
                elif data["type"] == "connection":
                    logger.info(f"Server message: {data['message']}")
                elif data["type"] == "error":
                    logger.error(f"Server error: {data['message']}")
                    
            except Exception as e:
                logger.error(f"Error receiving transcription: {e}")
        return None
    
    def audio_callback(self, indata, frames, time, status):
        """Callback for audio input"""
        if status:
            logger.warning(f"Audio status: {status}")
        
        # Convert to mono if stereo
        if indata.shape[1] > 1:
            audio_chunk = np.mean(indata, axis=1)
        else:
            audio_chunk = indata.flatten()
        
        # Resample if needed (Whisper expects 16kHz)
        if len(audio_chunk) > 0:
            # Create task to send audio chunk
            asyncio.create_task(self.send_audio_chunk(audio_chunk))
    
    async def start_listening(self):
        """Start listening to microphone and sending audio to server"""
        if not await self.connect():
            return
        
        try:
            # Start audio stream
            with sd.InputStream(
                callback=self.audio_callback,
                channels=1,
                samplerate=self.sample_rate,
                blocksize=self.chunk_size,
                dtype=np.float32
            ):
                logger.info("Started listening to microphone. Speak now!")
                logger.info("Press Ctrl+C to stop...")
                
                # Keep the connection alive and receive transcriptions
                while True:
                    await self.receive_transcription()
                    await asyncio.sleep(0.1)
                    
        except KeyboardInterrupt:
            logger.info("Stopping audio capture...")
        except Exception as e:
            logger.error(f"Error in audio capture: {e}")
        finally:
            if self.websocket:
                await self.websocket.close()

async def main():
    """Main function to run the client"""
    client = WhisperLiveClient()
    await client.start_listening()

if __name__ == "__main__":
    asyncio.run(main())