console.log("🔥 Bun server starting up...");

import { serve } from 'bun';
import { testConnection } from '../backend/routes/testConnection.js';
import { GET as statCard } from '../backend/routes/statcard.js';

serve({
  port: 3003,
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/api/RMS_Demo') {
      return await testConnection(req);
    }
    
    if (url.pathname === '/api/statcard') {
      return await statCard(req);
    }

    return new Response("Backend is running 🎉");
  },
});
