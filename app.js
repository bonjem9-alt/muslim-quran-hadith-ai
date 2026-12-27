
let selectedLanguage = "am";

// THEME SYSTEM
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");

  const button = document.getElementById("themeToggle");

  if (button) {
    button.textContent = theme === "dark" ? "☀️" : "🌙";
    button.title = theme === "dark" ? "Light Mode" : "Dark Mode";
  }

  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      "content",
      theme === "dark" ? "#080e13" : "#075e3c"
    );
}

function toggleTheme() {
  const newTheme = document.body.classList.contains("dark")
    ? "light"
    : "dark";

  localStorage.setItem("jemal-theme", newTheme);
  applyTheme(newTheme);
}

// LOAD SAVED THEME
const savedTheme = localStorage.getItem("jemal-theme") || "light";
applyTheme(savedTheme);


// LANGUAGE SYSTEM
function setLanguage(language) {
  selectedLanguage = language;

  const input = document.getElementById("userInput");

  const placeholders = {
    am: "የቁርኣን ወይም የሀዲስ ጥያቄዎን ይጻፉ...",
    om: "Gaaffii Qur'aanaa ykn Hadiisaa keessan barreessaa...",
    ar: "اكتب سؤالك عن القرآن أو الحديث...",
    en: "Ask your Qur'an or Hadith question..."
  };

  input.placeholder = placeholders[language] || placeholders.en;
  input.dir = language === "ar" ? "rtl" : "auto";
}


// QUICK QUESTIONS
function askQuestion(question) {
  document.getElementById("userInput").value = question;
  sendMessage();
}


// CHAT MESSAGE
function addMessage(text, type) {
  const messages = document.getElementById("messages");

  const wrapper = document.createElement("div");
  wrapper.className = "message " + type;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = type === "ai" ? "☪" : "👤";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  if (type === "ai") {
    const name = document.createElement("strong");
    name.textContent = "Jemal Muslim AI";
    bubble.appendChild(name);
  }

  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  bubble.appendChild(paragraph);

  wrapper.appendChild(avatar);
  wrapper.appendChild(bubble);

  messages.appendChild(wrapper);
  messages.scrollTop = messages.scrollHeight;
}


// SEND MESSAGE TO AI
async function sendMessage() {
  const input = document.getElementById("userInput");
  const button = document.getElementById("sendButton");
  const typing = document.getElementById("typing");

  const question = input.value.trim();

  if (!question || button.disabled) return;

  addMessage(question, "user");

  input.value = "";
  button.disabled = true;
  typing.style.display = "block";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        message: question,
        language: selectedLanguage
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Something went wrong."
      );
    }

    addMessage(data.answer, "ai");

  } catch (error) {
    addMessage(
      "ይቅርታ፣ ችግር ተፈጥሯል። " + error.message,
      "ai"
    );

  } finally {
    button.disabled = false;
    typing.style.display = "none";
    input.focus();
  }
}


// ENTER TO SEND
document
  .getElementById("userInput")
  .addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  });
