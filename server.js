const express = require("express");
const bodyParser = require("body-parser");
const dialogflow = require("@google-cloud/dialogflow");
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors()); // <--- allow requests from browser

const PROJECT_ID = "your project id";
const CREDENTIALS = "your json file path";
const sessionId = uuidv4();

const sessionClient = new dialogflow.SessionsClient({
  keyFilename: CREDENTIALS,
});

app.post("/chat", async (req, res) => {
  const message = req.body.message;
  const sessionPath = sessionClient.projectAgentSessionPath(PROJECT_ID, sessionId);

  const request = {
    session: sessionPath,
    queryInput: {
      text: {
        text: message,
        languageCode: "en",
      },
    },
  };

  try {
    const responses = await sessionClient.detectIntent(request);
    const result = responses[0].queryResult;
    res.json({ reply: result.fulfillmentText });
  } catch (error) {
    console.error("Dialogflow error:", error);
    res.status(500).json({ reply: "Something went wrong." });
  }
});

app.listen(5000, () => console.log("Server running on http://127.0.0.1:5000"));
