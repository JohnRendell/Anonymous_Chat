# Anonymous_Chat
A chat web app using express and socket.io for backend and tailwind for frontend.

## Features  
- Anonymous sign‑in (no email/password), just your desired nickname!
- Real‑time messaging with socket.io.  
- Auto‑scroll to latest message  
- Private and Public rooms to join.
- Private chat.  

## Vercel deployment

Add these environment variables in the Vercel project settings:

- `COOKIE_KEY`: a long random value used to sign cookies
- `NODE_ENV`: `production`

The project includes `api/index.js` and `vercel.json` for Vercel.

Important: Vercel serverless functions are not designed for the same persistent,
single-process Socket.IO lifecycle as Render or a VPS. Socket.IO requires sticky
sessions and persistent server process state. For reliable real-time rooms and
private messaging, Render/Railway/Fly.io/VPS is recommended. Vercel can host
the static/API shell, but a Redis adapter and Vercel WebSocket-compatible runtime
are required for production real-time scaling.
