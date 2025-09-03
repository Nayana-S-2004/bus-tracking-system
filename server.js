const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from public directory
app.use(express.static('public'));

// Serve Next.js API routes (if running alongside Next.js)
// This allows the HTML version to use the same backend APIs

// Fallback to serve index.html for any unmatched routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`HTML version server running on http://localhost:${PORT}`);
    console.log('Make sure to also run the Next.js server for API endpoints:');
    console.log('npm run dev');
});