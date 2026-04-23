/* 

export const ocr_feature=async(req,res)=>{
    try{
        

        const {image}=req.body;

        if(!image) return res.status(400).json({error:"NO image found"});

        const apiKey = process.env.GOOGLE_VISION_API_KEY;
        const requestBody = {
                requests: [
                        {
                        image: {
                            content: image.includes(",") ? image.split(",")[1] : image // remove dataURL header
                        },
                        features: [{ type: "TEXT_DETECTION" }]
                        }
                    ]
        };

        const google_res= await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,{method:"POST",body:JSON.stringify(requestBody)})
       
        const data=await google_res.json();

        const fullText = data?.responses?.[0]?.fullTextAnnotation?.text || "No text detected";

        return res.json({
            ok: true,
            text: fullText, // extracted OCR text
            raw: data // optional full response
        });






    }catch(err){
        console.log(err);
        res.status(500).json({ error: "OCR failed", details: err.message });
    }



} */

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
