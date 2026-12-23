
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(__dirname));

app.post("/api/chat", async (req, res) => {
    try {
        const messages = req.body.messages;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Please send a message."
            });
        }

        if (messages.length > 20) {
            return res.status(400).json({
                error: "Too many messages."
            });
        }

        const safeMessages = messages.map(msg => {
            if (
                !["user", "assistant"].includes(msg.role) ||
                typeof msg.content !== "string" ||
                msg.content.length > 5000
            ) {
                throw new Error("Invalid message.");
            }

            return {
                role: msg.role,
                content: msg.content
            };
        });

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-20b",
                    messages: [
                        {
                            role: "system",
                            content: "You are SAAD AI, a friendly and helpful AI assistant. Give clear, useful and accurate answers."
                        },
                        ...safeMessages
                    ],
                    temperature: 0.7,
                    max_tokens: 1500
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Groq API error:", data);

            return res.status(502).json({
                error: "AI service is temporarily unavailable."
            });
        }

        res.json({
            reply: data.choices[0].message.content
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Something went wrong."
        });
    }
});

app.listen(PORT, () => {
    console.log(`SAAD AI running at http://localhost:${PORT}`);
});
