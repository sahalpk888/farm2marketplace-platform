import { model } from "../configs/ai.js";


export const parseUser=async(usertext)=>{

    const prompt = `

         Convert the following user requirement into JSON.

        Rules:
        - Extract item name
        - Extract quantity in kg
        - Extract maximum price per kg
        - Return ONLY JSON array
        - No explanation
        

        Example:
        Input: "I need 10kg apple under 50rs/kg"
        Output:
        [
        { "item": "apple", "qty": 10, "rate": 50 }
        ]

        User Input:
        "${usertext}"
    
    
    
    `;

    const result =await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

     text = text.replace(/```json|```/g, "").trim();

         return JSON.parse(text);

}