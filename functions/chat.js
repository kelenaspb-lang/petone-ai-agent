export default async (request) => {
  // Получаем API ключ из переменных окружения Cloudflare
  const anthropicApiKey = ENV.ANTHROPIC_API_KEY;

  if (!anthropicApiKey) {
    return new Response(JSON.stringify({ error: "Missing Anthropic API key" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }

  // Обработка CORS для запросов с Tilda
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };

  // Обработка предварительного запроса (OPTIONS) от браузера
  if (request.method === "OPTIONS") {
    return new Response(null, { headers });
  }

  // Принимаем данные от Tilda (сообщение пользователя)
  const body = await request.json().catch(() => ({}));
  const userMessage = body.message || "";

  if (!userMessage) {
    return new Response(JSON.stringify({ error: "No message provided" }), {
      status: 400,
      headers
    });
  }

  // Формируем запрос к Anthropic API (Claude)
  const claudeRequest = {
    model: "claude-3-haiku-20240307", // Или claude-3-opus-20240229 / claude-3-sonnet-20240229
    messages: [
      {
        role: "user",
        content: userMessage
      }
    ],
    max_tokens: 1024
  };

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": anthropicApiKey
      },
      body: JSON.stringify(claudeRequest)
    });

    const data = await response.json();

    if (!response.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || "Failed to call Claude API" }), {
        status: response.status,
        headers
      });
    }

    // Возвращаем только текст ответа Claude
    const assistantMessage = data.content?.?.text || "No response from AI.";

    return new Response(JSON.stringify({ reply: assistantMessage }), {
      status: 200,
      headers
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers
    });
  }
};
