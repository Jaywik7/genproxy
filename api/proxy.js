export default async function handler(req, res) {
  // 1. Get the target URL from the query string
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'Missing target URL' });
  }

  try {
    // 2. Fetch the target content
    const response = await fetch(decodeURIComponent(url));
    
    // Check if the request was successful
    if (!response.ok) {
      return res.status(response.status).json({ error: `Target responded with ${response.status}` });
    }

    // 3. Determine the content type (JSON or Image)
    const contentType = response.headers.get('content-type');

    // 4. Set CORS headers to allow your site to access this proxy
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }

    if (contentType && contentType.includes('application/json')) {
      // Proxy JSON data
      const data = await response.json();
      return res.status(200).json(data);
    } else {
      // Proxy binary data (images, etc.)
      const buffer = await response.arrayBuffer();
      res.setHeader('Content-Type', contentType || 'application/octet-stream');
      res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache images for 24h
      return res.status(200).send(Buffer.from(buffer));
    }
  } catch (error) {
    console.error('Proxy Error:', error);
    return res.status(500).json({ error: 'Failed to fetch target URL', message: error.message });
  }
}
