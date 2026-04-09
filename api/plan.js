export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { city, temperature, condition, aqi, question } = req.body;

  const prompt = `
You are a smart travel assistant. 
The user wants to visit ${city}.

Current weather conditions in ${city}:
- Temperature: ${temperature}
- Condition: ${condition}
- Air Quality Index: ${aqi} out of 5 (1=Good, 5=Very Poor)

User's question: ${question}

Give a helpful, practical travel response. 
Consider the weather and air quality in your advice.
Keep your response concise and well structured.
Use simple formatting with sections.
  `;

  try {
    const openaiRes = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 500,
        }),
      },
    );

    const data = await openaiRes.json();

    if (!data.choices || data.choices.length === 0) {
      return res.status(500).json({
        error: "No response from OpenAI",
        raw: data,
      });
    }

    const text = data.choices[0].message.content;
    return res.status(200).json({ result: text });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
