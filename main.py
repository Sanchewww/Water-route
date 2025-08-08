from fastapi import FastAPI, Depends, Request
from database import SessionLocal, Report
from sqlalchemy.orm import Session
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Query
from sqlalchemy import func
import datetime

app = FastAPI()

#CORS(cross origin resource sharing issue)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For now, allow all; for production, restrict to your frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to WaterRoute backend!"}

# Dependency for DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ReportCreate(BaseModel):
    severity: str
    description: str
    location: str
    lat: float
    lon: float

@app.post("/report")
def create_report(report: ReportCreate, db: Session = Depends(get_db)):
    db_report = Report(
        severity=report.severity,
        description=report.description,
        location=report.location,
        lat=report.lat,
        lon=report.lon,
        timestamp=datetime.datetime.utcnow()
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    return db_report

@app.get("/reports")
def get_reports(db: Session = Depends(get_db)):
    return db.query(Report).order_by(Report.timestamp.desc()).limit(20).all()
@app.get("/reports/nearby")
def get_nearby_reports(
    lat: float = Query(..., description="Latitude of search center"),
    lon: float = Query(..., description="Longitude of search center"),
    radius_km: float = Query(1.0, description="Search radius in kilometers"),
    db: Session = Depends(get_db)
):
    # Earth radius in km
    earth_radius = 6371

    # Haversine formula components using SQL func
    lat_rad = func.radians(lat)
    lon_rad = func.radians(lon)
    report_lat_rad = func.radians(Report.lat)
    report_lon_rad = func.radians(Report.lon)

    distance_formula = earth_radius * func.acos(
        func.cos(lat_rad) * func.cos(report_lat_rad) *
        func.cos(report_lon_rad - lon_rad) + func.sin(lat_rad) * func.sin(report_lat_rad)
    )

    # Query reports where distance <= radius_km
    nearby_reports = (
        db.query(Report)
        .filter(distance_formula <= radius_km)
        .order_by(Report.timestamp.desc())
        .limit(50)
        .all()
    )
    return nearby_reports