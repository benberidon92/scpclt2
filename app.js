// --- State ---
let role = "rep";
let transcript = [];
let scores = [];

const messagesDiv = document.getElementById("messages");
const repNameInput = document.getElementById("repName");
const scenarioSelect = document.getElementById("scenario");
const difficultySelect = document.getElementById("difficulty");

// --- Helpers ---
function addMessage(sender, text) {
  const msg = document.createElement("div");
  msg.className = `message ${sender}`;
  msg.textContent = `${sender === "rep" ? repNameInput.value || "Rep" : "Coach"}: ${text}`;
  messagesDiv.appendChild(msg);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;

  transcript.push({ sender, text });

  if (sender === "bot") speak(text);
}

// --- Speech Synthesis (Bot speaks) ---
function speak(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

// --- Speech Recognition (Rep speaks) ---
function listen() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech Recognition not supported in this browser. Use Chrome.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.start();

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    addMessage("rep", text);
    botRespond(text);
  };

  recognition.onerror = (event) => {
    console.error("Recognition error:", event.error);
  };
}

// --- Scenarios ---
const scenarios = {
  residential: [
    "Tell me more about what brings us out today. Is it foggy windows, a shower enclosure, mirrors, sash/hardware repair, Low-E upgrades, or safety glass?",
    "Are you planning to sell your home, or will you be staying long term?",
    "Have you had an inspection done yet?",
    "Would you like me to prepare a Glass Doctor Inspection Report?",
    "Many homeowners like upgrading to Low-E for comfort and resale value. Would you like me to go over that?"
  ],
  auto: [
    "Are you filing through insurance or paying cash for your auto glass replacement?",
    "Have you heard about ADAS recalibration? It’s required on most newer vehicles after windshield replacement.",
    "Would you like me to review warranty options with you?",
    "We offer financing to make repairs easier. Would that be helpful?"
  ],
  commercial: [
    "Tell me about the glass needs at your storefront or facility.",
    "Is this an emergency board-up, or scheduled replacement?",
    "Would you like to hear about our safety and security glass options?",
    "We also offer maintenance programs. Would you like to explore that?"
  ]
};

// --- Bot Response ---
function botRespond(repInput) {
  let track = scenarios[scenarioSelect.value];
  let response = track[Math.floor(Math.random() * track.length)];

  // Simple emotional tone simulation
  if (repInput.toLowerCase().includes("price")) {
    response = "I understand cost is important. Many customers choose our financing to make projects more affordable.";
  } else if (repInput.toLowerCase().includes("time")) {
    response = "We can work around your schedule. When would be the most convenient time for you?";
  }

  addMessage("bot", response);
}

// --- Event Listeners ---
document.getElementById("beginBtn").addEventListener("click", () => {
  const greeting = `Hello ${repNameInput.value || "Rep"}, welcome to your custom training session! Let's get started. Do you want to work on Residential, Auto, or Commercial calls today?`;
  addMessage("bot", greeting);
});

document.getElementById("switchBtn").addEventListener("click", () => {
  role = role === "rep" ? "bot" : "rep";
  addMessage("bot", `You are now playing the role of the ${role === "rep" ? "Rep" : "Customer"}.`);
});

document.getElementById("micBtn").addEventListener("click", () => {
  listen();
});

document.getElementById("endBtn").addEventListener("click", () => {
  addMessage("bot", "Thanks for stopping by, I'll talk to you soon.");
  exportCSV();
});

// --- CSV Export ---
function exportCSV() {
  const rows = transcript.map(r => `${r.sender},${r.text.replace(/,/g, ";")}`);
  const csv = "Sender,Message\n" + rows.join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "transcript.csv";
  a.click();
  URL.revokeObjectURL(url);
}
