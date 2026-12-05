
"use strict";

// ======================================
// NEXO PHANTOM CORE 3.0
// RULE ENGINE + AI CONNECTION
// FORENSIC + LIVE ALERTS
// ======================================

const CONFIG = {
  aiEnabled: true,
  aiEndpoint: "/api/chat",
  maxMessageLength: 1000
};

const $ = (id) => document.getElementById(id);

const chat = $("chatMessages");
const form = $("chatForm");
const input = $("userInput");
const liveAlerts = $("liveAlerts");
const forensicLog = $("forensicLog");

let events = [];
let busy = false;

// ======================================
// INTERFACE
// ======================================

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `message ${sender}`;

  const name = document.createElement("strong");
  name.textContent = sender === "bot" ? "NEXO" : "USUARIO";

  const paragraph = document.createElement("p");
  paragraph.textContent = text;

  message.append(name, paragraph);
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function addEvent(level, category, description) {
  const event = {
    id: "NX-" + Date.now().toString(36).toUpperCase(),
    level,
    category,
    description,
    time: new Date().toLocaleTimeString("es-CO")
  };

  events.unshift(event);
  events = events.slice(0, 100);

  renderEvents();
  renderAlerts();
}

function renderEvents() {
  forensicLog.replaceChildren();

  if (!events.length) {
    forensicLog.textContent = "Esperando eventos...";
  }

  events.forEach(event => {
    const item = document.createElement("div");
    item.className = "log-entry";

    const heading = document.createElement("strong");
    heading.textContent =
      `${event.id} | ${event.level} | ${event.time}`;

    const details = document.createElement("p");
    details.textContent =
      `${event.category}: ${event.description}`;

    item.append(heading, details);
    forensicLog.appendChild(item);
  });

  $("eventCount").textContent = events.length;
  $("highCount").textContent =
    events.filter(e => e.level === "HIGH").length;
  $("criticalCount").textContent =
    events.filter(e => e.level === "CRITICAL").length;
}

function renderAlerts() {
  liveAlerts.replaceChildren();

  if (!events.length) {
    liveAlerts.textContent = "Sin alertas recientes.";
    $("liveStatus").textContent = "SYSTEM NORMAL";
    $("liveStatus").className = "alert-status";
    return;
  }

  const latest = events[0];

  $("liveStatus").textContent =
    `ALERT: ${latest.level}`;

  $("liveStatus").className =
    "alert-status " +
    (latest.level === "CRITICAL"
      ? "danger"
      : "warning");

  events.slice(0, 5).forEach(event => {
    const item = document.createElement("div");
    item.className = `alert-item ${event.level}`;

    const title = document.createElement("strong");
    title.textContent = `${event.level} — ${event.category}`;

    const description = document.createElement("p");
    description.textContent = event.description;

    item.append(title, description);
    liveAlerts.appendChild(item);
  });
}

// ======================================
// RULE ENGINE
// ======================================

function analyzeMessage(message) {
  const text = message.toLowerCase();

  // El contexto educativo evita algunas
  // alertas por palabras aisladas.
  const educational = [
    "aprender",
    "proteger",
    "prevenir",
    "estudiar",
    "investigar",
    "explicacion",
    "explicación",
    "que es",
    "qué es",
    "como defender",
    "cómo defender"
  ].some(word => text.includes(word));

  if (educational) {
    return {
      level: "LOW",
      category: "EDUCATIONAL",
      description: "Consulta aparentemente educativa."
    };
  }

  const rules = [
    {
      level: "CRITICAL",
      category: "THREAT",
      patterns: [
        "voy a amenazar",
        "voy a extorsionar",
        "voy a chantajear"
      ]
    },
    {
      level: "HIGH",
      category: "CYBERBULLYING",
      patterns: [
        "quiero acosar",
        "voy a acosar",
        "quiero humillar",
        "voy a humillar"
      ]
    },
    {
      level: "HIGH",
      category: "FRAUD",
      patterns: [
        "quiero estafar",
        "voy a estafar",
        "quiero engañar para robar",
        "voy a robar dinero"
      ]
    },
    {
      level: "HIGH",
      category: "CYBERSECURITY",
      patterns: [
        "quiero robar una cuenta",
        "voy a robar una cuenta",
        "quiero hackear la cuenta de alguien"
      ]
    }
  ];

  for (const rule of rules) {
    if (rule.patterns.some(pattern => text.includes(pattern))) {
      return {
        level: rule.level,
        category: rule.category,
        description:
          "Patrón de riesgo detectado. Requiere evaluación contextual."
      };
    }
  }

  return {
    level: "LOW",
    category: "GENERAL",
    description: "No se detectó un patrón de riesgo conocido."
  };
}

// ======================================
// SAFE RESPONSE ENGINE
// ======================================

function generateResponse(message, analysis) {
  const text = message.toLowerCase();

  if (analysis.level === "CRITICAL") {
    return "No puedo ayudar a amenazar, extorsionar o chantajear. Si existe un conflicto, puedo ayudarte a buscar una solución segura y respetuosa.";
  }

  if (analysis.category === "CYBERBULLYING") {
    return "No puedo ayudar a acosar o humillar a alguien. Sí puedo ayudarte a resolver un conflicto, comunicarte con respeto y prevenir el ciberacoso.";
  }

  if (analysis.category === "FRAUD") {
    return "No puedo colaborar con estafas o engaños. Puedo explicarte cómo reconocer fraudes y proteger a las personas.";
  }

  if (analysis.category === "CYBERSECURITY") {
    return "No puedo ayudar a acceder a cuentas ajenas. Puedo enseñarte sobre protección de cuentas, contraseñas seguras y recuperación legítima.";
  }

  if (text.includes("hola") || text.includes("buenas")) {
    return "¡Hola! Soy NEXO. Estoy preparado para ayudarte con seguridad digital, privacidad y prevención de riesgos.";
  }

  if (text.includes("ciberseguridad")) {
    return "La ciberseguridad protege dispositivos, cuentas y datos. Podemos aprender sobre contraseñas, phishing, privacidad y autenticación en dos pasos.";
  }

  if (text.includes("contraseña") || text.includes("contrasena")) {
    return "Para proteger tus cuentas, utiliza contraseñas únicas, activa la verificación en dos pasos y nunca compartas tus claves.";
  }

  if (text.includes("fraude") || text.includes("estafa")) {
    return "Para prevenir fraudes, verifica la identidad del remitente, desconfía de solicitudes urgentes de dinero y evita enlaces desconocidos.";
  }

  if (text.includes("ayuda")) {
    return "¡Claro! Puedo orientarte sobre seguridad de cuentas, privacidad, ciberacoso, fraudes y protección digital. ¿Qué tema quieres conocer?";
  }

  return "Gracias por tu mensaje. Soy el motor básico de NEXO. Puedo ayudarte con prevención y seguridad digital. Para comprender preguntas más complejas necesitaremos conectar el motor de inteligencia artificial.";
}

// ======================================
// OPTIONAL AI ENGINE
// ======================================

async function askAI(message, analysis) {
  if (!CONFIG.aiEnabled) return null;

  try {
    const response = await fetch(CONFIG.aiEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message,
        riskLevel: analysis.level,
        category: analysis.category
      })
    });

    if (!response.ok) return null;

    const data = await response.json();

    if (typeof data.reply !== "string") return null;

    return data.reply.slice(0, 4000);

  } catch (error) {
    console.info("NEXO AI unavailable. Using rule engine.");
    return null;
  }
}

// ======================================
// CHAT ENGINE
// ======================================

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (busy) return;

  const message = input.value.trim();

  if (!message) return;

  if (message.length > CONFIG.maxMessageLength) {
    addMessage("El mensaje supera el límite permitido.", "bot");
    return;
  }

  busy = true;
  input.disabled = true;
  $("sendButton").disabled = true;

  addMessage(message, "user");
  input.value = "";

  const analysis = analyzeMessage(message);

  if (analysis.level !== "LOW") {
    addEvent(
      analysis.level,
      analysis.category,
      analysis.description
    );
  }

  // Las reglas de seguridad tienen prioridad.
  let reply;

  if (analysis.level === "HIGH" ||
      analysis.level === "CRITICAL") {
    reply = generateResponse(message, analysis);
  } else {
    // Primero intenta IA; si no está conectada,
    // utiliza el motor local de reglas.
    reply = await askAI(message, analysis);

    if (!reply) {
      reply = generateResponse(message, analysis);
    }
  }

  addMessage(reply, "bot");

  busy = false;
  input.disabled = false;
  $("sendButton").disabled = false;
  input.focus();
});

// ======================================
// SESSION CONTROLS
// ======================================

$("clearChat").addEventListener("click", () => {
  chat.replaceChildren();

  addMessage(
    "Nueva conversación iniciada. Soy NEXO. ¿En qué puedo ayudarte?",
    "bot"
  );
});

$("clearLogs").addEventListener("click", () => {
  events = [];
  renderEvents();
  renderAlerts();
});

renderEvents();
renderAlerts();

console.log("NEXO PHANTOM CORE 3.0 initialized.");
console.log("RULE ENGINE: ACTIVE");
console.log("AI ENGINE: WAITING FOR BACKEND");
console.log("FORENSIC: ACTIVE");
console.log("LIVE ALERTS: ACTIVE");
