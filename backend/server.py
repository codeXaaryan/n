from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks, File, UploadFile, Form
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
import hashlib
import json
import base64
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory
UPLOAD_DIR = ROOT_DIR / 'uploads'
UPLOAD_DIR.mkdir(exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# LLM API Key
LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Define Models
class TouristCreate(BaseModel):
    name: str
    passport: str
    emergency_contact: str
    travel_itinerary: str
    
class Tourist(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    passport: str
    emergency_contact: str
    travel_itinerary: str
    blockchain_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class IncidentCreate(BaseModel):
    tourist_id: str
    type: str  # theft, medical, harassment, accident, other
    description: str
    location: Dict[str, float]  # {"lat": 0.0, "lng": 0.0}
    severity: str  # low, medium, high, critical

class Incident(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tourist_id: str
    tourist_name: Optional[str] = None
    type: str
    description: str
    location: Dict[str, float]
    severity: str
    status: str = "open"  # open, investigating, resolved
    image_path: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LocationUpdate(BaseModel):
    tourist_id: str
    location: Dict[str, float]  # {"lat": 0.0, "lng": 0.0}

class LocationTracking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tourist_id: str
    location: Dict[str, float]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GeoZoneCreate(BaseModel):
    name: str
    type: str  # safe, danger, restricted
    coordinates: List[List[float]]  # [[lat, lng], ...]
    description: str

class GeoZone(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str
    coordinates: List[List[float]]
    description: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessage(BaseModel):
    tourist_id: str
    message: str

class ChatResponse(BaseModel):
    response: str
    timestamp: datetime

class SOSAlert(BaseModel):
    tourist_id: str
    location: Dict[str, float]
    message: Optional[str] = None

class IncidentStatusUpdate(BaseModel):
    status: str  # open, investigating, resolved

def generate_blockchain_hash(tourist_data: dict) -> str:
    """Generate a blockchain-style hash for tourist digital ID"""
    data_string = json.dumps(tourist_data, sort_keys=True)
    return hashlib.sha256(data_string.encode()).hexdigest()

# Routes
@api_router.get("/")
async def root():
    return {"message": "Smart Tourist Safety Monitoring System", "status": "operational"}

# Tourist Digital ID Routes
@api_router.post("/tourists", response_model=Tourist)
async def register_tourist(input: TouristCreate):
    """Register a new tourist with blockchain-based digital ID"""
    tourist_data = input.model_dump()
    tourist_data['id'] = str(uuid.uuid4())
    
    # Generate blockchain hash
    tourist_data['blockchain_hash'] = generate_blockchain_hash(tourist_data)
    tourist_data['created_at'] = datetime.now(timezone.utc)
    
    tourist_obj = Tourist(**tourist_data)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = tourist_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.tourists.insert_one(doc)
    return tourist_obj

@api_router.get("/tourists", response_model=List[Tourist])
async def get_tourists():
    """Get all registered tourists"""
    tourists = await db.tourists.find({}, {"_id": 0}).to_list(1000)
    
    for tourist in tourists:
        if isinstance(tourist['created_at'], str):
            tourist['created_at'] = datetime.fromisoformat(tourist['created_at'])
    
    return tourists

@api_router.get("/tourists/{tourist_id}", response_model=Tourist)
async def get_tourist(tourist_id: str):
    """Get tourist by ID"""
    tourist = await db.tourists.find_one({"id": tourist_id}, {"_id": 0})
    
    if not tourist:
        raise HTTPException(status_code=404, detail="Tourist not found")
    
    if isinstance(tourist['created_at'], str):
        tourist['created_at'] = datetime.fromisoformat(tourist['created_at'])
    
    return tourist

@api_router.post("/tourists/verify/{tourist_id}")
async def verify_tourist(tourist_id: str):
    """Verify tourist blockchain hash"""
    tourist = await db.tourists.find_one({"id": tourist_id}, {"_id": 0})
    
    if not tourist:
        raise HTTPException(status_code=404, detail="Tourist not found")
    
    # Recreate hash and verify
    stored_hash = tourist['blockchain_hash']
    tourist_copy = tourist.copy()
    del tourist_copy['blockchain_hash']
    del tourist_copy['created_at']
    
    new_hash = generate_blockchain_hash(tourist_copy)
    
    return {
        "verified": stored_hash == new_hash,
        "blockchain_hash": stored_hash,
        "tourist_id": tourist_id
    }

# Incident Management Routes
@api_router.post("/incidents")
async def report_incident(
    tourist_id: str = Form(...),
    type: str = Form(...),
    description: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    severity: str = Form(...),
    image: Optional[UploadFile] = File(None)
):
    """Report a new incident with optional image"""
    # Get tourist name
    tourist = await db.tourists.find_one({"id": tourist_id}, {"_id": 0})
    tourist_name = tourist['name'] if tourist else "Unknown"
    
    incident_id = str(uuid.uuid4())
    image_path = None
    
    # Save image if provided
    if image:
        file_ext = image.filename.split('.')[-1]
        image_filename = f"{incident_id}.{file_ext}"
        image_path = str(UPLOAD_DIR / image_filename)
        
        with open(image_path, "wb") as f:
            content = await image.read()
            f.write(content)
    
    incident_data = {
        'id': incident_id,
        'tourist_id': tourist_id,
        'tourist_name': tourist_name,
        'type': type,
        'description': description,
        'location': {'lat': latitude, 'lng': longitude},
        'severity': severity,
        'status': "open",
        'image_path': image_path,
        'created_at': datetime.now(timezone.utc).isoformat(),
        'updated_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.incidents.insert_one(incident_data)
    return incident_data

@api_router.get("/incidents/image/{incident_id}")
async def get_incident_image(incident_id: str):
    """Get incident image"""
    incident = await db.incidents.find_one({"id": incident_id}, {"_id": 0})
    
    if not incident or not incident.get('image_path'):
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_path = incident['image_path']
    if not os.path.exists(image_path):
        raise HTTPException(status_code=404, detail="Image file not found")
    
    return FileResponse(image_path)

@api_router.get("/incidents", response_model=List[Incident])
async def get_incidents():
    """Get all incidents"""
    incidents = await db.incidents.find({}, {"_id": 0}).to_list(1000)
    
    for incident in incidents:
        if isinstance(incident['created_at'], str):
            incident['created_at'] = datetime.fromisoformat(incident['created_at'])
        if isinstance(incident['updated_at'], str):
            incident['updated_at'] = datetime.fromisoformat(incident['updated_at'])
    
    return incidents

@api_router.patch("/incidents/{incident_id}/status")
async def update_incident_status(incident_id: str, status_update: IncidentStatusUpdate):
    """Update incident status"""
    result = await db.incidents.update_one(
        {"id": incident_id},
        {"$set": {"status": status_update.status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    return {"success": True, "incident_id": incident_id, "new_status": status_update.status}

@api_router.get("/incidents/analytics")
async def get_incident_analytics():
    """Get incident analytics"""
    incidents = await db.incidents.find({}, {"_id": 0}).to_list(1000)
    
    total = len(incidents)
    by_type = {}
    by_severity = {}
    by_status = {}
    
    for incident in incidents:
        # Count by type
        by_type[incident['type']] = by_type.get(incident['type'], 0) + 1
        # Count by severity
        by_severity[incident['severity']] = by_severity.get(incident['severity'], 0) + 1
        # Count by status
        by_status[incident['status']] = by_status.get(incident['status'], 0) + 1
    
    return {
        "total_incidents": total,
        "by_type": by_type,
        "by_severity": by_severity,
        "by_status": by_status
    }

# Location Tracking Routes
@api_router.post("/location/track")
async def track_location(location_update: LocationUpdate):
    """Update tourist location"""
    tracking_data = {
        "id": str(uuid.uuid4()),
        "tourist_id": location_update.tourist_id,
        "location": location_update.location,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.location_tracking.insert_one(tracking_data)
    
    # Check if tourist is in danger zone
    geo_zones = await db.geo_zones.find({"type": "danger"}, {"_id": 0}).to_list(100)
    
    alerts = []
    for zone in geo_zones:
        # Simple check - in production would use proper geofencing
        alerts.append({
            "zone_name": zone['name'],
            "zone_type": zone['type'],
            "message": f"Warning: You are near a {zone['type']} zone - {zone['name']}"
        })
    
    return {
        "success": True,
        "location_tracked": True,
        "alerts": alerts
    }

@api_router.get("/location/history/{tourist_id}")
async def get_location_history(tourist_id: str, limit: int = 50):
    """Get location history for a tourist"""
    history = await db.location_tracking.find(
        {"tourist_id": tourist_id},
        {"_id": 0}
    ).sort("timestamp", -1).limit(limit).to_list(limit)
    
    return history

# Geo-Fencing Routes
@api_router.post("/geozones", response_model=GeoZone)
async def create_geozone(input: GeoZoneCreate):
    """Create a new geo-fence zone"""
    zone_data = input.model_dump()
    zone_data['id'] = str(uuid.uuid4())
    zone_data['created_at'] = datetime.now(timezone.utc)
    
    zone_obj = GeoZone(**zone_data)
    
    doc = zone_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.geo_zones.insert_one(doc)
    return zone_obj

@api_router.get("/geozones", response_model=List[GeoZone])
async def get_geozones():
    """Get all geo-fence zones"""
    zones = await db.geo_zones.find({}, {"_id": 0}).to_list(1000)
    
    for zone in zones:
        if isinstance(zone['created_at'], str):
            zone['created_at'] = datetime.fromisoformat(zone['created_at'])
    
    return zones

@api_router.delete("/geozones/{zone_id}")
async def delete_geozone(zone_id: str):
    """Delete a geo-fence zone"""
    result = await db.geo_zones.delete_one({"id": zone_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Zone not found")
    
    return {"success": True, "zone_id": zone_id}

# AI Chat Assistant Routes
@api_router.post("/chat", response_model=ChatResponse)
async def chat_with_ai(chat_msg: ChatMessage):
    """Chat with AI assistant for safety information"""
    try:
        # Get tourist info for context
        tourist = await db.tourists.find_one({"id": chat_msg.tourist_id}, {"_id": 0})
        
        context = ""
        if tourist:
            context = f"Tourist Name: {tourist['name']}, Itinerary: {tourist['travel_itinerary']}"
        
        # Create chat with AI
        chat = LlmChat(
            api_key=LLM_KEY,
            session_id=f"tourist_{chat_msg.tourist_id}",
            system_message="You are a helpful tourist safety assistant. Provide concise, accurate safety information, travel tips, and emergency guidance. Keep responses brief and actionable."
        ).with_model("openai", "gpt-4")
        
        user_message = UserMessage(
            text=f"{context}\n\nUser Question: {chat_msg.message}"
        )
        
        response = await chat.send_message(user_message)
        
        # Store chat history
        chat_history = {
            "id": str(uuid.uuid4()),
            "tourist_id": chat_msg.tourist_id,
            "message": chat_msg.message,
            "response": response,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await db.chat_history.insert_one(chat_history)
        
        return ChatResponse(
            response=response,
            timestamp=datetime.now(timezone.utc)
        )
    except Exception as e:
        logging.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI chat error: {str(e)}")

@api_router.get("/chat/history/{tourist_id}")
async def get_chat_history(tourist_id: str, limit: int = 50):
    """Get chat history for a tourist"""
    history = await db.chat_history.find(
        {"tourist_id": tourist_id},
        {"_id": 0}
    ).sort("timestamp", -1).limit(limit).to_list(limit)
    
    return history

# SOS Emergency Routes
@api_router.post("/sos")
async def trigger_sos(sos_alert: SOSAlert):
    """Trigger SOS emergency alert"""
    # Get tourist info
    tourist = await db.tourists.find_one({"id": sos_alert.tourist_id}, {"_id": 0})
    
    if not tourist:
        raise HTTPException(status_code=404, detail="Tourist not found")
    
    # Create critical incident
    incident_data = {
        "id": str(uuid.uuid4()),
        "tourist_id": sos_alert.tourist_id,
        "tourist_name": tourist['name'],
        "type": "sos_emergency",
        "description": sos_alert.message or "SOS Emergency Alert Triggered",
        "location": sos_alert.location,
        "severity": "critical",
        "status": "open",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.incidents.insert_one(incident_data)
    
    # In production, this would trigger SMS/email to emergency contacts
    return {
        "success": True,
        "message": "SOS alert sent to authorities",
        "incident_id": incident_data['id'],
        "emergency_contact": tourist['emergency_contact']
    }

@api_router.get("/ai/risk-assessment")
async def get_risk_assessment(lat: float, lng: float):
    """Get AI-powered risk assessment for a location"""
    try:
        chat = LlmChat(
            api_key=LLM_KEY,
            session_id="risk_assessment",
            system_message="You are a location safety analyst. Provide brief risk assessments."
        ).with_model("openai", "gpt-4")
        
        user_message = UserMessage(
            text=f"Provide a brief safety assessment for coordinates: {lat}, {lng}. Include: 1) General safety level (Low/Medium/High risk), 2) Common safety concerns, 3) One safety tip. Keep it under 100 words."
        )
        
        response = await chat.send_message(user_message)
        
        return {
            "location": {"lat": lat, "lng": lng},
            "assessment": response
        }
    except Exception as e:
        logging.error(f"Risk assessment error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Risk assessment error: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()