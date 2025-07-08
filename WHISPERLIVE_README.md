# WhisperLive - Real-time Speech Recognition

WhisperLive is a real-time speech recognition system that uses OpenAI's Whisper model to provide live transcription of audio streams. This implementation includes a server, Python client, and web client for easy integration.

## Features

- 🎤 **Real-time transcription** using OpenAI's Whisper model
- 🌐 **WebSocket-based communication** for low-latency streaming
- 🖥️ **Web client** with beautiful UI for easy testing
- 🐍 **Python client** for programmatic access
- 🔧 **Configurable model sizes** (tiny, base, small, medium, large)
- 🚀 **FastAPI server** with health checks and CORS support
- 📱 **Responsive design** for mobile and desktop use

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Start the Server

```bash
python whisper_live_server.py
```

The server will start on `http://localhost:8000`

### 3. Use the Web Client

Open `whisper_live_web_client.html` in your browser and:
1. Click "Connect" to connect to the server
2. Click "Start Recording" to begin speech recognition
3. Speak into your microphone
4. View real-time transcriptions

### 4. Or Use the Python Client

```bash
python whisper_live_client.py
```

## Project Structure

```
├── whisper_live_server.py      # FastAPI server with WebSocket support
├── whisper_live_client.py      # Python client example
├── whisper_live_web_client.html # Web-based client with UI
├── requirements.txt            # Python dependencies
└── WHISPERLIVE_README.md       # This file
```

## API Endpoints

### Server Endpoints

- `GET /` - Server status and version
- `GET /health` - Health check endpoint
- `WS /ws/{client_id}` - WebSocket endpoint for real-time transcription

### WebSocket Messages

#### From Client to Server
- Binary audio data (float32 format, 16kHz sample rate)

#### From Server to Client
```json
{
  "type": "transcription",
  "text": "Hello world",
  "confidence": 0.95,
  "timestamp": "2024-01-01T12:00:00Z"
}
```

```json
{
  "type": "connection",
  "message": "Connected to WhisperLive server",
  "client_id": "client_123"
}
```

```json
{
  "type": "error",
  "message": "Error description"
}
```

## Configuration

### Server Configuration

You can modify the server settings in `whisper_live_server.py`:

```python
whisper_live = WhisperLive(
    model_name="base",    # Options: "tiny", "base", "small", "medium", "large"
    device="cpu",         # Options: "cpu", "cuda" (if GPU available)
    compute_type="int8"   # Options: "int8", "float16", "float32"
)
```

### Model Comparison

| Model | Parameters | English-only model | Multilingual model | Required VRAM | Relative speed |
|-------|------------|-------------------|-------------------|---------------|----------------|
| tiny  | 39 M       | tiny.en           | tiny              | ~1 GB         | ~32x           |
| base  | 74 M       | base.en           | base              | ~1 GB         | ~16x           |
| small | 244 M      | small.en          | small             | ~2 GB         | ~6x            |
| medium| 769 M      | medium.en         | medium            | ~5 GB         | ~2x            |
| large | 1550 M     | N/A               | large             | ~10 GB        | 1x             |

## Usage Examples

### Python Client

```python
import asyncio
from whisper_live_client import WhisperLiveClient

async def main():
    client = WhisperLiveClient(
        server_url="ws://localhost:8000/ws",
        client_id="my_client"
    )
    await client.start_listening()

if __name__ == "__main__":
    asyncio.run(main())
```

### Custom Integration

```python
import websockets
import numpy as np

async def custom_client():
    async with websockets.connect("ws://localhost:8000/ws/my_client") as websocket:
        # Send audio data
        audio_data = np.random.random(16000).astype(np.float32)
        await websocket.send(audio_data.tobytes())
        
        # Receive transcription
        response = await websocket.recv()
        print(f"Transcription: {response}")
```

## Troubleshooting

### Common Issues

1. **Import errors**: Make sure all dependencies are installed:
   ```bash
   pip install -r requirements.txt
   ```

2. **Audio device not found**: Check your microphone permissions and device settings

3. **WebSocket connection failed**: Ensure the server is running on the correct port

4. **Poor transcription quality**: Try using a larger model or check audio quality

### Performance Tips

- Use GPU acceleration if available (`device="cuda"`)
- Use smaller models for faster processing
- Ensure good audio quality (16kHz, mono, clear speech)
- Close unnecessary applications to free up system resources

## Development

### Adding New Features

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Testing

```bash
# Test server
python whisper_live_server.py

# Test Python client
python whisper_live_client.py

# Test web client
# Open whisper_live_web_client.html in browser
```

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgments

- OpenAI for the Whisper model
- The WhisperLive community for inspiration
- FastAPI for the excellent web framework

## Support

If you encounter any issues or have questions:

1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed information

---

**Note**: This is a demonstration implementation. For production use, consider:
- Adding authentication
- Implementing rate limiting
- Using HTTPS/WSS for secure communication
- Adding proper error handling and logging
- Optimizing for your specific use case