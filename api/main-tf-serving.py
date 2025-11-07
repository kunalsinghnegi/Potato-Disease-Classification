from fastapi import FastAPI, UploadFile, File
from io import BytesIO
from PIL import Image
import numpy as np
import requests
from fastapi.middleware.cors import CORSMiddleware

CLASS_NAMES = ["Early Blight", "Healthy", "Late Blight"]

# TF Serving REST API URL
TF_SERVING_URL = "http://localhost:8501/v1/models/model:predict"


app = FastAPI()

# Allow requests from React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/ping")
async def ping():
    return {"message": "hello, i am alive"}

def read_file_as_image(data) -> np.ndarray:
    image = np.array(Image.open(BytesIO(data)))
    return image

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    image = read_file_as_image(await file.read())
    img_batch = np.expand_dims(image, 0)
    json_data={
        "instances":img_batch.tolist()
    }
    response=requests.post(TF_SERVING_URL,json=json_data)

    predictions = response.json()["predictions"][0]


    index = int(np.argmax(predictions))
    predicted_class = CLASS_NAMES[index]
    confidence = float(np.max(predictions))

    return {
        "class": predicted_class,
        "confidence": confidence
    }
