import http from "http";
import QRCode from "qrcode";

const PORT = 5000;

// Helper function to handle CORS and JSON responses
const sendResponse = (res, statusCode, data) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    // Handle preflight CORS request
    sendResponse(res, 204, {});
    return;
  }

  if (req.url === "/api/generate" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const { text } = JSON.parse(body);
        if (!text) return sendResponse(res, 400, { error: "Text is required" });

        const qrImage = await QRCode.toDataURL(text);
        sendResponse(res, 200, { qrImage });
      } catch (err) {
        sendResponse(res, 500, { error: "Failed to generate QR" });
      }
    });
  } else {
    sendResponse(res, 404, { error: "Not Found" });
  }
});

server.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
