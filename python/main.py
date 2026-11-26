from fastapi import FastAPI
from pydantic import BaseModel
import pickle
import numpy as np

app = FastAPI()

# Load trained model
model = pickle.load(open("model.pkl", "rb"))

# Load encoders
product_encoder = pickle.load(open("product_encoder.pkl", "rb"))
###location_encoder = pickle.load(open("location_encoder.pkl", "rb"))

# Request format
class ProductInput(BaseModel):
    product: str    
    month: int
   

@app.post("/predict")
def predict(data: ProductInput):

    # Convert text to numbers
    product = product_encoder.transform([data.product])[0]
    ###location = location_encoder.transform([data.location])[0]

    # Prepare input
    features = np.array([[product, data.month]])

    # Predict
    prediction = model.predict(features)[0]

    return {
        "suggested_price": round(prediction, 2)
        
    }