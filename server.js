const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const SHEET_ID = process.env.SHEET_ID || 'DEMO';

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Mock data for DEMO mode
const getMockData = () => {
  return {
    "last_updated": new Date(Date.now() - 120 * 1000).toISOString(),
    "total_leads": 47,
    "active_leads": 29,
    "not_qualified": 8,
    "meeting_booked": 5,
    "qualification_rate": "82.9%",
    "email_reply_rate": "34.5%",
    "wa_reply_rate": "51.2%",
    "meeting_conversion_rate": "10.6%",
    "email_sent": 38,
    "email_replied": 13,
    "whatsapp_sent": 25,
    "whatsapp_replied": 11,
    "pending_follow_ups": [
      { "name": "Arjun Mehta", "company": "Pixel Labs", "role": "Creative Director", "hours_since_sent": 44 },
      { "name": "Priya Nair", "company": "Studiomojo", "role": "Brand Lead", "hours_since_sent": 31 }
    ],
    "meeting_booked_leads": [
      { "name": "Rahul Shah", "company": "Mreatives", "match_percentage": "94%" },
      { "name": "Divya K", "company": "Creatio Studio", "match_percentage": "88%" }
    ],
    "recent_activity": [
      { "name": "Rahul Shah", "company": "Mreatives", "status": "Meeting Booked", "hours_ago": 1 },
      { "name": "Arjun Mehta", "company": "Pixel Labs", "status": "Email Sent", "hours_ago": 44 }
    ],
    "by_status": {
      "New": 3,
      "Email Sent": 14,
      "Email Replied — Calendly Sent": 6,
      "WhatsApp Sent": 7,
      "WhatsApp Replied — Calendly Sent": 5,
      "Meeting Booked": 5,
      "Not Qualified": 8,
      "Dropped": 0
    },
    "by_source": { "LinkedIn": 22, "Apollo": 15, "Google": 10 },
    "by_priority_tier": { "Tier1": 18, "Tier2": 14, "Tier3": 9, "Low": 6 }
  };
};

// API proxy endpoint
app.get('/api/data', async (req, res) => {
  if (SHEET_ID === 'DEMO') {
    return res.json({ source: 'demo', data: getMockData() });
  }

  try {
    const sheetUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=Live`;
    const response = await fetch(sheetUrl);
    if (!response.ok) {
      throw new Error(`Google Sheets responded with status ${response.status}`);
    }
    const text = await response.text();
    const startIdx = text.indexOf('setResponse(');
    if (startIdx === -1) {
      throw new Error("Invalid response format from Google Sheets");
    }
    const jsonStart = startIdx + 'setResponse('.length;
    const jsonEnd = text.lastIndexOf(')');
    const jsonString = text.substring(jsonStart, jsonEnd);
    const jsonData = JSON.parse(jsonString);

    res.json({ source: 'sheet', data: jsonData });
  } catch (err) {
    console.error("Error fetching sheet data:", err.message);
    res.status(500).json({ error: "Failed to fetch data from source", message: err.message });
  }
});

// Serve frontend fallback for SPA router if needed
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
