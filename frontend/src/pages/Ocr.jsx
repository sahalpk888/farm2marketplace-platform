import React, { useState } from 'react'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'

const Ocr = () => {
    const [select, setselect] = useState(null)
    const [ok, setok] = useState(true)
    const [isProcessing, setIsProcessing] = useState(false)
    const [error, setError] = useState("") // ✅ Added missing state
    
    const { setOcrData, navigate } = useAppContext()

    const handle = (e) => {
        setselect(e.target.files[0])
        setError("") // Clear any previous errors
    }

    const changing = () => {
        setok(true)
        setselect(null)
        setError("")
    }

    function readAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.onerror = () => reject("Failed to read image")
            reader.readAsDataURL(file)
        })
    }

    // ✅ Fixed function name
    /* const parseLicenseText = (text) => {
        const dob = text.match(/\b([0-3]?\d[\/\-][01]?\d[\/\-][0-9]{2,4})\b/)?.[1] || ""
        const licenseNumber = text.match(/(DL|DL No|License|Licence)\s*[:\-]?\s*([A-Z0-9-]{6,20})/i)?.[2] || ""
        const name = text.match(/Name[:\-]?\s*([A-Za-z ]+)/i)?.[1] || ""
        const address = text.match(/Address[:\-]?\s*([A-Za-z0-9 ,]+)/i)?.[1] || ""
        return { name, dob, licenseNumber, address, rawText: text }
    }
    

    const handleNext = async () => {
        if (!select) {
            setError("No file selected")
            return
        }

        setIsProcessing(true)
        setError("")
        
        try {
            const base64 = await readAsDataURL(select)
            const endpoint = 'http://localhost:4000/api/driver/ocr';

            const resp = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ image: base64 })
            })

            const data = await resp.json()
            
            if (!resp.ok) {
                throw new Error(data.error || "OCR request failed")
            }

            const parsed = parseLicenseText(data.text)

            // Store globally in context
            setOcrData({
                ...parsed,
                imagePreview: base64
            })

            navigate("/ocrpage")
            
        } catch (err) {
            console.error("OCR Error:", err)
            setError(err.message || "OCR failed")
        } finally {
            setIsProcessing(false)
        }
    } // ✅ Added missing closing brace */

    function parseLicenseText(text) {
        console.log("🔍 Parsing text:", text);
        
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        
        let name = "";
        let licenseNumber = "";
        let dob = "";
        let address = "";
        let issueDate = "";
        let validTill = "";
        let bloodGroup = "";

        // ========== 1. EXTRACT LICENSE NUMBER ==========
        licenseNumber = 
            // Pattern: "Driving Licence No: WB-012010807783"
            text.match(/(?:Driving Licence No|Licence No|License No|DL No\.?)[:\s]*([A-Z]{2}[-\/]?\d+)/i)?.[1] ||
            // Pattern: "No.: 1/12918/2009"
            text.match(/No\.\s*:\s*([0-9\/]+)/)?.[1] ||
            // Pattern: Standalone "KL-1234567890"
            text.match(/\b([A-Z]{2}[-\/]\d{10,})\b/)?.[1] ||
            "";

        console.log("✅ License Number:", licenseNumber);

        // ========== 2. EXTRACT NAME ==========
        // Kerala format: "Name" then on next line "S/WID of" then actual name
        const keralNameMatch = text.match(/Name[\s\n]*S\/W\/?I?D\s+of[\s\n]*:?\s*([A-Z][A-Z\s]+?)(?=\n|Address|$)/i);
        if (keralNameMatch) {
            name = keralNameMatch[1].trim();
        } else {
            // West Bengal format: "Name: RITWIK GANGOPADHYAY"
            const nameMatch = text.match(/Name[:\s]+([A-Z][A-Z\s]+?)(?:\n|Address|Date|S\/)/i);
            if (nameMatch) {
                name = nameMatch[1].trim();
            } else {
                // Fallback: look line by line
                for (let i = 0; i < lines.length; i++) {
                    if (/^name[:\s]*$/i.test(lines[i])) {
                        // Check next few lines for name
                        for (let j = 1; j <= 3 && i + j < lines.length; j++) {
                            const candidate = lines[i + j]
                                .replace(/^[:\s]+/, '')
                                .replace(/^S\/W\/I?D\s+of[:\s]*/i, '')
                                .trim();
                            
                            if (/^[A-Z][A-Z\s]{3,}$/i.test(candidate) && 
                                !/address|date|blood|licence/i.test(candidate)) {
                                name = candidate;
                                break;
                            }
                        }
                        if (name) break;
                    }
                }
            }
        }

        console.log("✅ Name:", name);

        // ========== 3. EXTRACT DATE OF BIRTH ==========
        // Look for "Date of Birth" label specifically
        const dobMatch = text.match(/(?:Date of Birth|DOB|D\.O\.B\.?)[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i);
        if (dobMatch) {
            dob = dobMatch[1];
        } else {
            // Kerala format: DOB appears near beginning, before "Valid from"
            const allDates = [];
            const dateMatches = text.matchAll(/\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})\b/g);
            for (const match of dateMatches) {
                allDates.push(match[1]);
            }
            
            // Filter out future dates (likely valid till dates)
            const currentYear = new Date().getFullYear();
            for (const date of allDates) {
                const parts = date.split(/[\/\-]/);
                const year = parseInt(parts[2]);
                if (year < currentYear && year > 1940) { // reasonable birth year range
                    dob = date;
                    break;
                }
            }
        }

        console.log("✅ DOB:", dob);

        // ========== 4. EXTRACT ISSUE DATE ==========
        issueDate = 
            text.match(/(?:Date of Issue|Issue Date|Date)[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i)?.[1] ||
            text.match(/(?:Valid from|Valid From)[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i)?.[1] ||
            "";

        console.log("✅ Issue Date:", issueDate);

        // ========== 5. EXTRACT VALID TILL ==========
        validTill = 
            text.match(/(?:Valid Till|Valid To|Valid Upto)[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i)?.[1] ||
            "";

        console.log("✅ Valid Till:", validTill);

        // ========== 6. EXTRACT BLOOD GROUP ==========
        bloodGroup = text.match(/Blood Group[:\s]*([ABO][+-]?|AB[+-]?)/i)?.[1] || "";

        // ========== 7. EXTRACT ADDRESS ==========
        // Find address section, stop at DOB, Blood Group, or Valid
        const addressMatch = text.match(/Address[:\s]*([\s\S]*?)(?=\n?(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}|Blood Group|Valid|Date of Birth|Category|S\/W\/D|$))/i);
        if (addressMatch) {
            address = addressMatch[1]
                .replace(/\n/g, ' ')
                .replace(/\s+/g, ' ')
                .replace(/:[A-Z0-9+\-]+\s*$/, '') // Remove trailing blood group if present
                .trim();
        }

        console.log("✅ Address:", address);

        return {
            name: name.trim(),
            dob: dob.trim(),
            licenseNumber: licenseNumber.trim(),
            address: address.trim(),
            issueDate: issueDate.trim(),
            validTill: validTill.trim(),
            bloodGroup: bloodGroup.trim(),
            rawText: text
        };
    }

    const handleNext = async () => {
        if (!select) {
        setError("No file selected")
        return
        }

        setIsProcessing(true)
        setError("")

        try {
        const base64 = await readAsDataURL(select)
        const endpoint = 'http://localhost:4000/api/driver/ocr';

        const resp = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: base64 })
        })

        // check response status before parsing JSON
        if (!resp.ok) {
            // try to get JSON error or text
            let errText = null
            try {
            const errJson = await resp.json()
            errText = errJson.error || JSON.stringify(errJson)
            } catch {
            errText = await resp.text().catch(() => `Server responded ${resp.status}`)
            }
            throw new Error(errText || `Server responded ${resp.status}`)
        }

        const data = await resp.json()

        const parsed = parseLicenseText(data.text || data || "")

        // Store globally in context (including preview)
        setOcrData({
            ...parsed,
            imagePreview: base64
        })

        navigate("/ocrpage")

        } catch (err) {
        console.error("OCR Error:", err)
        setError(err.message || "OCR failed")
        } finally {
        setIsProcessing(false)
        }
    }

    return (
        <div className='flex flex-col h-screen'>
            <div className='w-full h-30 bg-blue-800 text-white place-items-center flex justify-center'>
                <p className='text-2xl'>Upload your Driving License</p>
            </div>
            <div className='bg-gray-200 flex-grow flex items-center justify-center'>
                <div className='w-200 h-100 bg-white flex flex-col items-center justify-center gap-4 p-10 border-3 border-dotted border-gray-400'>
                    {!select && ok ? (
                        <>
                            <img className='w-20' src={assets.upload_icon} alt="Upload" />
                            <label htmlFor='upload' className='w-30 p-3 rounded-sm bg-primary text-center cursor-pointer'>
                                Upload Here
                            </label>
                            <input type='file' className='hidden' id='upload' onChange={handle} accept='image/*' />
                        </>
                    ) : null}
                    
                    {select && (
                        <>
                            <img className='w-[300px] h-[180px] border-1' src={URL.createObjectURL(select)} alt="Preview" />

                            <div className='flex gap-10 mt-5'>
                                <button 
                                    className='w-[100px] h-[30px] bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400' 
                                    onClick={changing}
                                    disabled={isProcessing}
                                >
                                    Reset
                                </button>
                                {/* ✅ Single Next button */}
                                <button 
                                    className='w-[100px] h-[30px] bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400' 
                                    onClick={handleNext} 
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? "Processing..." : "Next"}
                                </button>
                            </div>
                            
                            {/* ✅ Error message display */}
                            {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
                            
                            {/* ✅ Processing indicator */}
                            {isProcessing && (
                                <p className='text-sm text-gray-600 mt-2'>
                                    Analyzing license with AI...
                                </p>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    )
} // ✅ Added missing closing brace

export default Ocr