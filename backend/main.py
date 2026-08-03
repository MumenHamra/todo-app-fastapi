from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from database import Base, engine
from models import TaskModel
app = FastAPI()

Base.metadata.create_all(bind=engine)

app.mount(

"/static",
StaticFiles(directory="static"),
name= "static"

)

templates = Jinja2Templates(directory="templates")

class Task(BaseModel):
    title: str


tasks = []


@app.get("/", response_class=HTMLResponse)
def show_homepage(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


@app.get("/home")
def get_home():
    return {"message": "Hello from FastAPI"}
    

@app.post("/tasks")
def create_task(task: Task):
    tasks.append(task.title)

    return {
        "message": "Task created successfully",
        "task": task.title
    }