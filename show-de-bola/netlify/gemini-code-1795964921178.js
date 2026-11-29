exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers, body: "" };

  try {
    const token = process.env.PAGBANK_TOKEN;
    if (!token) throw new Error("PAGBANK_TOKEN não configurado no Netlify.");

    const checkoutId = event.queryStringParameters?.id;
    if (!checkoutId) return { statusCode: 400, headers, body: JSON.stringify({ error: "Parâmetro 'id' obrigatório." }) };

    const isSandbox = process.env.PAGBANK_ENV === "sandbox";
    const baseUrl = isSandbox
      ? `https://sandbox.api.pagseguro.com/checkouts/${encodeURIComponent(checkoutId)}`
      : `https://api.pagseguro.com/checkouts/${encodeURIComponent(checkoutId)}`;

    const response = await fetch(baseUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    return { statusCode: response.status, headers, body: JSON.stringify(data) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};