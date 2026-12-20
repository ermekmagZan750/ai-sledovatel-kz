export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).send("Telegram bot is running");
  }

  try {
    const message = req.body?.message;
    const chatId = message?.chat?.id;
    const userText = message?.text;

    if (!chatId || !userText) {
      return res.status(200).send("OK");
    }

    const aiResponse = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          input: userText,
        }),
      }
    );

    const data = await aiResponse.json();

    const reply =
      data.output?.flatMap(item => item.content || [])
        .find(item => item.type === "output_text")?.text ||
      "Кешіріңіз, жауап дайындау мүмкін болмады.";

    await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: reply.slice(0, 4000),
        }),
      }
    );

    return res.status(200).send("OK");
  } catch (error) {
    console.error(error);
    return res.status(500).send("Error");
  }
}
