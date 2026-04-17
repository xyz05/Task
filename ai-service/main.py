from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import numpy as np
from sklearn.linear_model import LinearRegression
import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Configure Gemini
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
model_gemini = genai.GenerativeModel('gemini-1.5-flash')

class PredictionInput(BaseModel):
    history: list[float]

@app.post("/predict")
async def predict_demand(data: PredictionInput):
    if len(data.history) < 2:
        raise HTTPException(status_code=400, detail="Not enough history to predict")
    
    # Reshape history for linear regression
    # X - time steps, y - usage values
    X = np.array(range(len(data.history))).reshape(-1, 1)
    y = np.array(data.history)
    
    # Fit model
    model = LinearRegression().fit(X, y)
    
    # Predict the next point (next 24-hour demand approximation)
    next_index = np.array([[len(data.history)]])
    prediction = model.predict(next_index)[0]
    
    return {"predicted_demand": float(max(0, prediction))} # Ensure no negative demand

@app.post("/analyze")
async def analyze_resource(data: PredictionInput):
    prompt = f"Analyze the following resource usage history and give short insights: {data.history}"
    response = model_gemini.generate_content(prompt)
    return {"analysis": response.text}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
