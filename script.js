async function generatePoem() {
  const topic = document.getElementById("topic").value.trim();
  const tone = document.getElementById("tone").value;
  const style = document.getElementById("style").value;

  const output = document.getElementById("output");
  const loading = document.getElementById("loading");
  const actions = document.getElementById("action-buttons");

  if (!topic) {
    alert("Please enter a topic");
    return;
  }

  loading.classList.remove("hidden");
  output.innerText = "";
  output.classList.add("hidden");
  actions.classList.add("hidden");

  const prompt = `Write a ${tone} ${style} poem about ${topic}.`;

  let poem = "";
  try {
    poem = await fetchGeneratedPoem(prompt);
    if (!poem) {
      throw new Error("Empty response from AI");
    }
  } catch (err) {
    console.warn("AI generation failed, using fallback poem.", err);
    poem = createFallbackPoem(topic, tone, style);
  } finally {
    loading.classList.add("hidden");
  }

  output.innerText = poem;
  output.classList.remove("hidden");
  actions.classList.remove("hidden");
}

async function fetchGeneratedPoem(prompt) {
  const res = await fetch("https://api-inference.huggingface.co/models/gpt2", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_length: 120
      }
    })
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Request failed with status ${res.status}`);
  }

  const data = await res.json();
  const generated = Array.isArray(data) ? data[0]?.generated_text : data?.generated_text;
  return generated?.trim();
}

function createFallbackPoem(topic, tone, style) {
  const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const toneVibes = {
    happy: ["sunlit", "glittering", "golden", "bright"],
    sad: ["misty", "hushed", "languid", "wind-touched"],
    romantic: ["tender", "languid", "breathless", "warm"],
    deep: ["echoing", "weighty", "soft-spoken", "still"]
  };

  const styleHooks = {
    "free verse": "The lines wander where the heart lets them go.",
    rhyming: "Each couplet keeps a gentle, steady rhyme.",
    haiku: "Three short breaths capture the scene and fade."
  };

  const vibe = randomItem(toneVibes[tone] || ["still"]);
  const styleLine = styleHooks[style] || "";
  const closing = tone === "sad" ? "and yet hope lingers at the edge." : "and the feeling stirs on.";

  const lines = [
    `A ${vibe} curtain of words blooms around ${topic}.`,
    styleLine,
    `I trace ${topic} with ${tone} brushes across the paper.`,
    `It breathes in the quiet, ${tone === "happy" ? "smiling" : "listening"}.`,
    closing
  ];

  return lines.filter(Boolean).join("\n");
}

function copyPoem() {
  const text = document.getElementById("output").innerText;
  if (!text) {
    alert("Generate a poem before copying.");
    return;
  }
  navigator.clipboard.writeText(text);
  alert("Copied!");
}

function downloadPoem() {
  const text = document.getElementById("output").innerText;
  if (!text) {
    alert("Generate a poem before downloading.");
    return;
  }
  const blob = new Blob([text], { type: "text/plain" });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "poem.txt";
  a.click();
}
