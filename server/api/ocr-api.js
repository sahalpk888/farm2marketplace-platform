

import vision from "@google-cloud/vision";

const client = new vision.ImageAnnotatorClient({
  keyFilename: "./credentials/google-vision-ocr.json", 
});

export const ocr_feature = async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ error: "No image provided" });
    }

    // Remove data:image/png;base64, header if present
    const base64Image = image.includes(",") ? image.split(",")[1] : image;
    const buffer = Buffer.from(base64Image, "base64");

    // Perform OCR
    const [result] = await client.textDetection(buffer);

    const fullText = result?.fullTextAnnotation?.text || "No text detected";

    return res.json({
      ok: true,
      text: fullText,
      raw: result,
    });

  } catch (err) {
    console.error("OCR Error:", err);
    return res.status(500).json({
      error: "OCR failed",
      details: err.message,
    });
  }
};
