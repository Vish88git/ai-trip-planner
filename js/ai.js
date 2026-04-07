const aiBtn = document.getElementById("aiBtn");
const aiQuestion = document.getElementById("aiQuestion");
const aiResponse = document.getElementById("aiResponse");

aiBtn.addEventListener("click", async function () {

  // Check if city has been searched first
  if (!window.weatherContext || !window.weatherContext.city) {
    aiResponse.innerHTML = '<p class="ai-placeholder">Please search for a city first!</p>';
    return;
  }

  const question = aiQuestion.value.trim();
  if (question === "") {
    aiResponse.innerHTML = '<p class="ai-placeholder">Please type a question first!</p>';
    return;
  }

  // Show loading state
  aiBtn.disabled = true;
  aiBtn.textContent = "Thinking...";
  aiResponse.innerHTML = '<p class="ai-loading">✨ AI is planning your trip...</p>';

  try {
    const response = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city: window.weatherContext.city,
        temperature: window.weatherContext.temperature,
        condition: window.weatherContext.condition,
        aqi: window.weatherContext.aqi,
        question: question
      })
    });

    const data = await response.json();

    if (data.result) {
      aiResponse.textContent = data.result;
    } else {
      aiResponse.innerHTML = '<p class="ai-placeholder">Something went wrong. Try again.</p>';
    }

  } catch (error) {
    aiResponse.innerHTML = '<p class="ai-placeholder">Could not reach AI. Check connection.</p>';
  }

  // Reset button
  aiBtn.disabled = false;
  aiBtn.textContent = "Ask AI";
});

// Enter key support
aiQuestion.addEventListener("keypress", function (e) {
  if (e.key === "Enter") aiBtn.click();
});