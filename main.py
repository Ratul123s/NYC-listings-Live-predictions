from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
import joblib  # type: ignore[import-not-found]
import pandas as pd  # type: ignore[import-untyped]
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI(title="Room Type Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

COLUMNS = [
    "latitude",
    "longitude",
    "price",
    "minimum_nights",
    "number_of_reviews",
    "reviews_per_month",
    "calculated_host_listings_count",
    "availability_365",
    "neighbourhood_group",
    "neighbourhood",
]

MODEL_PATH = Path(__file__).resolve().parent / "Model_pipeline.pkl"
model = joblib.load(MODEL_PATH)


# Pydantic Model = the input validation
class Features(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "latitude": 40.7128,
                "longitude": -74.006,
                "price": 150.0,
                "minimum_nights": 2,
                "number_of_reviews": 10,
                "reviews_per_month": 1.5,
                "calculated_host_listings_count": 1,
                "availability_365": 200,
                "neighbourhood_group": "Manhattan",
                "neighbourhood": "Chelsea",
            }
        }
    )

    latitude: float = Field(..., ge=-90, le=90, description="Latitude must be between -90 and 90")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude must be between -180 and 180")
    price: float = Field(..., gt=0, description="Price must be greater than 0")
    minimum_nights: int = Field(..., ge=1, le=365, description="Minimum nights required for booking")
    number_of_reviews: int = Field(..., ge=0, description="Total number of reviews")
    reviews_per_month: float = Field(..., ge=0, description="Average number of reviews per month")
    calculated_host_listings_count: int = Field(..., ge=0, description="Total number of listings by the host")
    availability_365: int = Field(..., ge=0, le=365, description="Number of days the listing is available in a year")
    neighbourhood_group: str = Field(..., min_length=1, description="The neighborhood group of the listing")
    neighbourhood: str = Field(..., min_length=1, description="Specific neighborhood name of the listing")


class PredictionResponse(BaseModel):
    prediction_room_type: str
    probability: list[float]


@app.get("/", response_model=str)
def greet():
    return "Hola"


@app.post("/predict", response_model=PredictionResponse)
def predict(features: Features):
    row = pd.DataFrame([features.model_dump()], columns=COLUMNS)
    prediction = model.predict(row)
    probability = model.predict_proba(row)

    return PredictionResponse(
        prediction_room_type=str(prediction[0]),
        probability=[float(p) for p in probability.tolist()[0]],
    )


def custom_openapi():
    """Remove auto-generated 422 validation error entries from OpenAPI docs."""
    if app.openapi_schema:
        return app.openapi_schema
    openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        routes=app.routes,
    )
    for path_item in openapi_schema.get("paths", {}).values():
        for operation in path_item.values():
            if isinstance(operation, dict) and "responses" in operation:
                operation["responses"].pop("422", None)
    schemas = openapi_schema.get("components", {}).get("schemas", {})
    schemas.pop("HTTPValidationError", None)
    schemas.pop("ValidationError", None)
    app.openapi_schema = openapi_schema
    return app.openapi_schema


app.openapi = custom_openapi
