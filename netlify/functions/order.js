const BOT_TOKEN = "9194933622:AAFvga-D69j1YDvB5OYZiui9VgVMm6S3CtE";
const CHAT_ID = "1112374836";

const const PRODUCTS = {
  1: { name: "AirPods with Charging Case", price: 10 },
  2: { name: "USB-C to Lightning Cable", price: 5 },
  3: { name: "USB-C 60W Charge Cable (1m)", price: 5 },
  4: { name: "USB-C Power Adapter", price: 5 },
  5: { name: "MagSafe Clear Phone Case", price: 5 },
  6: { name: "Ah boy", price: 5 }
};

const esc = (str) =>
  String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { name, phone, address, items } = JSON.parse(event.body || "{}");
    if (!name || !phone || !address || !Array.isArray(items) || !items.length) {
      return { statusCode: 400, body: "Invalid order data" };
    }

    let total = 0;
    const lines = [];

    for (const item of items) {
      const product = PRODUCTS[item.id];
      const qty = Number(item.q) || 0;
      if (!product || qty <= 0) continue;
      const subtotal = product.price * qty;
      total += subtotal;
      lines.push(`• ${esc(product.name)} × ${qty} — $${subtotal.toFixed(2)}`);
    }

    if (!lines.length) {
      return { statusCode: 400, body: "No valid items in order" };
    }

    const text = [
      "🛍️ <b>New Order – Lychin Store</b>",
      "",
      `👤 <b>Name:</b> ${esc(name)}`,
      `📞 <b>Phone:</b> ${esc(phone)}`,
      `📍 <b>Address:</b> ${esc(address)}`,
      "",
      "<b>Items:</b>",
      ...lines,
      "",
      `💰 <b>Total:</b> $${total.toFixed(2)}`
    ].join("\n");

    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: "HTML"
      })
    });

    if (!res.ok) {
      return { statusCode: 502, body: "Telegram API error" };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: true })
    };
  } catch (err) {
    return { statusCode: 500, body: "Server error" };
  }
};
