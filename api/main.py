from fastapi import FastAPI,UploadFile,File
import tensorflow as tf
from tensorflow import keras
from io import BytesIO
from PIL import Image
import uvicorn
import numpy as np
import os

model_path = os.path.join(os.path.dirname(__file__), '..', 'models', '1.keras')
model_path = os.path.abspath(model_path)

# Load model
MODEL = tf.keras.models.load_model(model_path)

CLASS_NAMES = ["Early Blight","Healthy","Late Blight"]

app=  FastAPI()

@app.get("/ping")
async def ping():
    return "hello, i am alive"


def read_file_as_image(data) -> np.ndarray:
    image = np.array(Image.open(BytesIO(data)))
    return image

@app.post("/predict")
async def predict(
    file:UploadFile = File(...)
):
    image = read_file_as_image(await file.read())
    img_batch=np.expand_dims(image,0)
    predictions=MODEL.predict(img_batch)
    index=np.argmax(predictions)

    predicted_class = CLASS_NAMES[index]
    confidence=np.max(predictions[0])


    return {
        "class":predicted_class,
        "confidence":float(confidence)
    }
    

if __name__ == "__main__":
   uvicorn.run(app,host='localhost',port=8000)