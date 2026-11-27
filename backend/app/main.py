from fastapi import FastAPI
from app.api.issues import router as issues_router
from app.api.github import router as github_router
from app.api.analytics import router as analytics_router
from fastapi.middleware.cors import CORSMiddleware

# fastapi application
app = FastAPI(title="IssuePilot", 
              description="AI-Powered Github issue Triage and Management Assistant",
              version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(issues_router, prefix="/api/v1")
app.include_router(
    github_router,
    prefix="/api/v1",
    tags=["GitHub Integration"]
)
app.include_router(
    analytics_router,
    prefix="/api/v1/analytics",
    tags=["Analytics"]
)

# root endpoint
@app.get("/")
def root():
    return {
        "message" : "Welcome to IssuePilot!",
        "status" : "running"
    }

# health check endpoint
@app.get("/health")
def health_check():
    return {
        "status":"healthy",
        "application" : "IssuePilot" 
    }