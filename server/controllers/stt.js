import axios from "axios";
import fs from "fs";

export const speechToText = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file received" });
    }

    const filePath = req.file.path;

    // Send audio to Python Whisper service
    const whisperRes = await axios.post(
      "http://127.0.0.1:8000/transcribe",
      fs.createReadStream(filePath),
      {
        headers: { "Content-Type": "audio/wav" },
      }
    );

    fs.unlinkSync(filePath); // delete temp file

    const text = whisperRes.data.text || "";

    // ✅ VERIFICATION LOGIC
    const verified = text.toLowerCase().includes("i am john");

    return res.json({
      text,
      verified,
    });

  } catch (error) {
    console.error("STT Error:", error.message);
    return res.status(500).json({ error: "Speech processing failed" });
  }
};
