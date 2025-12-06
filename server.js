// 📦 Imports
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import multer from "multer";
import fetch from "node-fetch";
import nodemailer from "nodemailer";
import { google } from "googleapis";

// 🔧 Config
const PORT = process.env.PORT || 3000;
const __dirname = path.resolve();

// 📁 Path to JSON file
const dataPath = path.join(__dirname, "utils", "loyalty.json");

// 🔄 Load and save helpers
function loadUsers() {
  if (!fs.existsSync(dataPath)) return {};
  return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
}
function saveUsers(users) {
  fs.writeFileSync(dataPath, JSON.stringify(users, null, 2));
}
let users = loadUsers();

// 🛡️ Middleware
const app = express();
app.use(cors());
app.use(express.json());

// 📋 Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// 🔍 Loyalty endpoints (simplified placeholders)
app.post("/api/check-loyalty", (req, res) => { /* ... */ });
app.post("/api/register-loyalty", (req, res) => { /* ... */ });
app.post("/api/award-stamps", (req, res) => { /* ... */ });
app.post("/api/loyalty-summary", (req, res) => { /* ... */ });
app.post("/api/redeem-reward", (req, res) => { /* ... */ });

// Utility: Generate unique order ID
function generateOrderId() {
  const now = new Date();
  const timestamp = now.getTime();
  const random = Math.floor(Math.random() * 10000);
  return `ORD-${timestamp}-${random}`;
}

// ✅ Google Sheets Setup
const SPREADSHEET_ID = "1pUlPUGBXxWrdTu4U57CfnZYooGAdQr-ZOAQrhao-F5M";
const auth = new google.auth.GoogleAuth({
  keyFile: "service-account.json",
  scopes: ["https://www.googleapis.com/auth/spreadsheets"]
});
const sheets = google.sheets({ version: "v4", auth });

// 📸 Multer setup for file uploads
const upload = multer({ dest: "uploads/" });

// ✉️ Nodemailer setup
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "your-email@gmail.com",
    pass: process.env.EMAIL_PASSWORD
  }
});

// 🔑 UPS OAuth helper
let upsToken = null;
let upsTokenExpiresAt = 0;

async function getUpsToken() {
  const now = Date.now();
  if (upsToken && now < upsTokenExpiresAt - 60_000) return upsToken;

  const base64Creds = Buffer.from(
    `${process.env.UPS_CLIENT_ID}:${process.env.UPS_CLIENT_SECRET}`
  ).toString("base64");

  const tokenUrl =
    process.env.UPS_ENV === "production"
      ? "https://onlinetools.ups.com/security/v1/oauth/token"
      : "https://wwwcie.ups.com/security/v1/oauth/token";

  const resp = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      Authorization: `Basic ${base64Creds}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`UPS token request failed: ${resp.status} ${text}`);
  }

  const data = await resp.json();
  upsToken = data.access_token;
  upsTokenExpiresAt = now + data.expires_in * 1000;
  return upsToken;
}

// 🚚 UPS Shipping Rate Endpoint
app.post("/api/ups-shipping", async (req, res) => {
  const { street, city, state, zip, shippingMethod } = req.body;

  const serviceCodeMap = {
    express: "01",    // Next Day Air
    expedited: "02",  // 2nd Day Air
    standard: "03"    // Ground
  };
  const serviceCode = serviceCodeMap[shippingMethod] || "03";

  try {
    const token = await getUpsToken();
    const rateUrl =
      process.env.UPS_ENV === "production"
        ? "https://onlinetools.ups.com/api/rating/v1/Rate"
        : "https://wwwcie.ups.com/api/rating/v1/Rate";

    const payload = {
      RateRequest: {
        Request: { TransactionReference: { CustomerContext: "Checkout Rate" } },
        Shipment: {
          Shipper: { Address: { PostalCode: "02816", CountryCode: "US" } },
          ShipTo: {
            Address: {
              AddressLine: street,
              City: city,
              StateProvinceCode: state,
              PostalCode: zip,
              CountryCode: "US"
            }
          },
          Service: { Code: serviceCode },
          Package: [
            {
              PackagingType: { Code: "02" },
              PackageWeight: { UnitOfMeasurement: { Code: "LBS" }, Weight: "2" }
            }
          ]
        }
      }
    };

    const resp = await fetch(rateUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    console.log("📦 UPS Rate API response:", JSON.stringify(data, null, 2));
    if (!resp.ok) {
      const errMsg =
        data?.response?.errors?.[0]?.message ||
        data?.Fault?.faultstring ||
        "UPS Rate API error";
      return res.status(resp.status).json({ cost: "0.00", eta: "N/A", error: errMsg });
    }

    const ratedShipment = data?.RateResponse?.RatedShipment;
    const shipments = Array.isArray(ratedShipment) ? ratedShipment : [ratedShipment].filter(Boolean);
    const chosen =
      shipments.find(s => s?.Service?.Code === serviceCode) || shipments[0];

    let cost = "0.00";
    // Published Rates
    if (chosen?.TotalCharges?.MonetaryValue) {
      cost = chosen.TotalCharges.MonetaryValue;
    }
    
    // Negotiated Rates
    else if (chosen?.NegotiatedRateCharges?.NetSummaryCharges?.GrandTotal?.MonetaryValue) {
      cost = chosen.NegotiatedRateCharges.NetSummaryCharges.GrandTotal.MonetaryValue;
    }

    // Alternate negotiated rate structure
    else if (chosen?.NegotiatedRateCharges?.TotalCharge?.MonetaryValue) {
      cost = chosen.NegotiatedRateCharges.TotalCharge.MonetaryValue;
    }

    const etaDays = parseInt(chosen?.GuaranteedDelivery?.BusinessDaysInTransit || "0", 10);
    let eta = "N/A";
    if (etaDays > 0) {
      const etaDate = new Date();
      etaDate.setDate(etaDate.getDate() + etaDays);
      eta = etaDate.toDateString();
    }

    res.json({ cost, eta });
  } catch (err) {
    console.error("❌ UPS Rate API failed:", err);
    res.status(500).json({ cost: "0.00", eta: "N/A", error: "Server error" });
  }
});

// 🚚 UPS Shipment Creation (used in confirm-order)
async function createUpsShipment({ firstName, lastName, address, city, state, zip, serviceCode = "03" }) {
  const token = await getUpsToken();
  const shipUrl =
    process.env.UPS_ENV === "production"
      ? "https://onlinetools.ups.com/api/shipments/v1/ship"
      : "https://wwwcie.ups.com/api/shipments/v1/ship";

  const payload = {
    ShipmentRequest: {
      Request: { RequestOption: "nonvalidate" },
      Shipment: {
        Shipper: {
          Name: "Crafted by Bug",
          ShipperNumber: process.env.UPS_ACCOUNT_NUMBER,
          Address: { PostalCode: "02816", CountryCode: "US" }
        },
        ShipTo: {
          Name: `${firstName} ${lastName}`,
          Address: { AddressLine: address, City: city, StateProvinceCode: state, PostalCode: zip, CountryCode: "US" }
        },
        Service: { Code: serviceCode },
        Package: [
          {
            PackagingType: { Code: "02" },
            PackageWeight: { UnitOfMeasurement: { Code: "LBS" }, Weight: "2" }
          }
        ]
      }
    }
  };

  const resp = await fetch(shipUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await resp.json();
  if (!resp.ok) {
    const msg = data?.response?.errors?.[0]?.message || "UPS Shipping API error";
    throw new Error(`${resp.status} ${msg}`);
  }

  const shipped = data?.ShipmentResponse?.ShipmentResults;
  const trackingNumber =
    shipped?.PackageResults?.TrackingNumber ||
    shipped?.ShipmentIdentificationNumber ||
    "N/A";

  return { trackingNumber };
}

// 📦 Confirm order and send emails
app.post("/api/confirm-order", upload.array("uploads"), async (req, res) => {
  const {
    firstName,
    lastName,
    address,
    city,
    state,
    zip,
    deliveryEstimate,
    email,
    paypalOrderId,
    cart,
    shippingMethod // optional: "standard" | "expedited" | "express"
  } = req.body;

  const files = req.files || [];

  // Parse cart safely
  let parsedCart;
  try {
    parsedCart = typeof cart === "string" ? JSON.parse(cart) : cart;
  } catch {
    return res.status(400).json({ success: false, message: "Invalid cart format." });
  }
  if (!Array.isArray(parsedCart) || parsedCart.some(item => !item.name || typeof item.price !== "number")) {
    return res.status(400).json({ success: false, message: "Invalid cart items." });
  }

  // Generate order details
  const orderId = generateOrderId();
  const fullAddress = `${address}, ${city}, ${state} ${zip}`;

  // Cart summary strings
  const cartSummary = parsedCart
    .map(item => `${item.name} ($${parseFloat(item.price).toFixed(2)} × ${item.quantity || 1})`)
    .join("; ");

  const cartHTML = parsedCart
    .map(
      item => `
        <li style="margin-bottom:8px;">
          ${item.image ? `<img src="${item.image}" alt="${item.name}" style="width:50px; margin-right:8px; vertical-align:middle;" />` : ""}
          <span style="vertical-align:middle;">${item.name} – $${parseFloat(item.price).toFixed(2)} × ${item.quantity || 1}</span>
        </li>
      `
    )
    .join("");

  const fileNames = files.map(f => f.originalname).join(", ") || "None";

  // Map shippingMethod to UPS service code
  const serviceCodeMap = { express: "01", expedited: "02", standard: "03" };
  const serviceCode = serviceCodeMap[shippingMethod] || "03";

  try {
    // Create UPS shipment (sandbox/production based on UPS_ENV)
    const { trackingNumber } = await createUpsShipment({
      firstName,
      lastName,
      address,
      city,
      state,
      zip,
      serviceCode
    });

    // Email: customer
    const mailOptionsCustomer = {
      from: "your-email@gmail.com",
      to: email,
      bcc: "Lyd@craftedbybug.com",
      subject: `Your Crafted by Bug Order – ${orderId}`,
      html: `
        <h2>Thank you, ${firstName}!</h2>
        <p>Your order <strong>${orderId}</strong> has been received.</p>
        <p><strong>Shipping to:</strong> ${fullAddress}</p>
        <p><strong>Estimated delivery:</strong> ${deliveryEstimate || "Shown at checkout"}</p>
        <p><strong>Tracking number:</strong> ${trackingNumber}</p>
        <p>
          <a href="https://www.ups.com/track?loc=en_US&tracknum=${trackingNumber}" target="_blank">
            Track your package
          </a>
        </p>
        <h3>Items:</h3>
        <ul style="list-style:none; padding-left:0;">${cartHTML}</ul>
        <hr />
        <p>We’re excited to start crafting your order 💕</p>
      `,
      attachments: files.map(f => ({ filename: f.originalname, path: f.path }))
    };

    // Email: internal orders inbox
    const mailOptionsOrders = {
      from: "your-email@gmail.com",
      to: "Lyd@craftedbybug.com",
      subject: `New Order Received – ${orderId}`,
      html: `
        <h2>New Order</h2>
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Customer:</strong> ${firstName} ${lastName}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Shipping Address:</strong> ${fullAddress}</p>
        <p><strong>Estimated Delivery:</strong> ${deliveryEstimate || "N/A"}</p>
        <p><strong>Tracking Number:</strong> ${trackingNumber}</p>
        <p><strong>PayPal Order ID:</strong> ${paypalOrderId || "N/A"}</p>
        <h3>Items:</h3>
        <ul style="list-style:none; padding-left:0;">${cartHTML}</ul>
        <p><strong>Uploaded Files:</strong> ${fileNames}</p>
      `,
      attachments: files.map(f => ({ filename: f.originalname, path: f.path }))
    };

    await transporter.sendMail(mailOptionsCustomer);
    await transporter.sendMail(mailOptionsOrders);

    // Log to Google Sheets
    const authClient = await auth.getClient();
    await sheets.spreadsheets.values.append({
      auth: authClient,
      spreadsheetId: SPREADSHEET_ID,
      range: "Orders!A1",
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [[
          new Date().toISOString(),       // Timestamp
          orderId,                        // Order ID
          `${firstName} ${lastName}`,     // Customer
          email,                          // Email
          fullAddress,                    // Address
          deliveryEstimate || "N/A",      // Delivery estimate
          paypalOrderId || "N/A",         // PayPal order ID
          cartSummary,                    // Cart summary
          fileNames,                      // Uploaded files
          trackingNumber                  // Tracking number
        ]]
      }
    });

    // Success response
    res.status(200).json({ success: true, orderId, trackingNumber });
  } catch (err) {
    console.error("❌ Order processing failed:", err);
    res.status(500).json({ success: false, message: "Failed to process order." });
  } finally {
    // Optional: cleanup uploaded temp files if you don't need to persist them
    // files.forEach(f => fs.unlink(f.path, () => {}));
  }
});

// 🚀 Server start
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});