exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers, body: "" };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers, body: JSON.stringify({ error: "Método não permitido" }) };

  try {
    const token = process.env.PAGBANK_TOKEN;
    if (!token) throw new Error("PAGBANK_TOKEN não configurado no Netlify.");

    const isSandbox = process.env.PAGBANK_ENV === "sandbox";
    const baseUrl = isSandbox
      ? "https://sandbox.api.pagseguro.com/checkouts"
      : "https://api.pagseguro.com/checkouts";

    const payload = JSON.parse(event.body || "{}");

    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    return { statusCode: response.status, headers, body: JSON.stringify(data) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};