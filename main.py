from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from crime_director import CrimeDirector

app = FastAPI(title="Spider-Man NYU Mission Director", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
director = CrimeDirector()

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/api/crimes/next")
def next_crime():
    return director.next_event()

@app.post("/api/crimes/{event_id}/complete")
def complete_crime(event_id: str):
    return director.complete(event_id)
