/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser with 50MB limit to safely support base64 schedules
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Route to parse schedule using Gemini API
  app.post("/api/parse-timetable", async (req, res) => {
    try {
      const { base64Data, mimeType } = req.body;

      if (!base64Data || !mimeType) {
        return res.status(400).json({ error: "Missing base64Data or mimeType" });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ 
          error: "GEMINI_API_KEY is not defined in the backend environment. Please configure it in Settings > Secrets." 
        });
      }

      // Initialize Google Gen AI with recommended standard pattern
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      // Prepare contents according to @google/genai structure
      const mediaPart = {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      };

      const promptPart = {
        text: `You are an expert academic schedule parser. Analyze this student course schedule timetable file (could be an image or a PDF document) and extract all the classes/lessons inside.
        
        Guidelines:
        1. Extract the name, instructor/teacher, classroom, day, start, end time, and the academic grade/year/level logically.
        2. Detect the day index: 1 for Monday, 2 for Tuesday, 3 for Wednesday, 4 for Thursday, 5 for Friday, 6 for Saturday, 7 for Sunday. (e.g. Pazartesi=1, Salı=2, Çarşamba=3, Perşembe=4, Cuma=5, Cumartesi=6, Pazar=7).
        3. Make sure to clean the lesson name (e.g. extract "ALGORİTMA VE PROGRAMLAMA 2" or "LİNEER CEBİR" even if it contains groups inside).
        4. If multiple parallel semesters, years or groups exist in the document (like Bilgisayar Mühendisliği 1, 2, 3, 4 etc.), detect and assign the "academicYear" value (such as "BİLGİSAYAR MÜHENDİSLİĞİ 1" or "Mühendislik 2") to EACH extracted lesson. It is critical to classify which year/group/grade a lesson belongs to.
        5. Start Time and End Time must follow the "HH:MM" format (e.g. "09:00", "13:30").
        
        Output MUST be a valid JSON array of objects fitting this structure:
        [
          {
            "name": "Lessons Name",
            "teacher": "Teacher/Instructor Name",
            "classroom": "Room/Lab/Bldg",
            "day": 1, // day index 1 to 7
            "startTime": "09:00",
            "endTime": "09:50",
            "academicYear": "BİLGİSAYAR MÜHENDİSLİĞİ 1" // Grade/Level heading under which this class resides
          }
        ]`
      };

      // Call Gemini 3.5 Flash (ideal for multimodal fast processing)
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [mediaPart, promptPart] },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                teacher: { type: Type.STRING },
                classroom: { type: Type.STRING },
                day: { type: Type.INTEGER, description: "1 for Mon, 2 for Tue, 3 for Wed, 4 for Thu, 5 for Fri, 6 for Sat, 7 for Sun" },
                startTime: { type: Type.STRING, description: "HH:MM format" },
                endTime: { type: Type.STRING, description: "HH:MM format" },
                academicYear: { type: Type.STRING, description: "Academic year or Grade group header this lesson belongs to, e.g. BİLGİSAYAR MÜHENDİSLİĞİ 1" }
              },
              required: ["name", "day", "startTime", "endTime"]
            }
          }
        }
      });

      const resultText = response.text || "[]";
      let parsedLessons = [];
      try {
        parsedLessons = JSON.parse(resultText);
      } catch (e) {
        console.error("JSON parsing error from Gemini output:", e);
        return res.status(500).json({ error: "Failed to parse Gemini output as reliable JSON array.", rawText: resultText });
      }

      return res.json({ success: true, lessons: parsedLessons });

    } catch (error: any) {
      console.error("API Error in parse-timetable:", error);
      return res.status(500).json({ error: error.message || "Unknown error occurred context-wise" });
    }
  });

  // Serve static files / Vite dev middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
