export async function sendMessage(message: string, personality: string) {

  const response = await fetch("http://127.0.0.1:8001/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: message,
      personality: personality
    })
  });

  const data = await response.json();

  return data.response;
}