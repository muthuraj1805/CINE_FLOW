const HF_API_KEY = process.env.EXPO_PUBLIC_HF_TOKEN;

export const askAI = async (message) => {
  try {
    const response = await fetch(
      "https://router.huggingface.co/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "meta-llama/Meta-Llama-3-8B-Instruct",
          messages: [
            { role: "system", content: "You are a filmmaking assistant." },
            { role: "user", content: message }
          ],
          max_tokens: 200,
          temperature: 0.7,
        }),
      }
    );

    const text = await response.text();

    if (!response.ok) {
      console.log("HF ERROR:", response.status, text);
      return "AI request failed.";
    }

    const data = JSON.parse(text);

    return data.choices?.[0]?.message?.content?.trim() || "No response.";
  } catch (error) {
    console.log("HF NETWORK ERROR:", error);
    return "Network error.";
  }
};