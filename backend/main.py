from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, constr
from sqlalchemy.orm import Session
from database import get_database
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

class TaskCreate(BaseModel):
    title: constr(strip_whitespace=True, min_length=1, max_length=255)


class TaskUpdate(BaseModel):
    completed: bool


tasks = []

DatabaseSession = Annotated[
    Session,
    Depends(get_database)
]

@app.get("/", response_class=HTMLResponse)
def show_homepage(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


@app.get("/home")
def get_home():
    return {"message": "Hello from FastAPI"}


@app.get("/tasks")
def get_tasks(database: DatabaseSession):
    stored_tasks = database.query(TaskModel).order_by(TaskModel.id).all()

    return {
        "tasks": [
            {
                "id": task.id,
                "title": task.title,
                "completed": task.completed
            }
            for task in stored_tasks
        ]
    }


@app.patch("/tasks/{task_id}")
def update_task(
    task_id: int,
    task_data: TaskUpdate,
    database: DatabaseSession
):
    task = database.get(TaskModel, task_id)

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    task.completed = task_data.completed
    database.commit()
    database.refresh(task)

    return {
        "message": "Task updated successfully",
        "task": {
            "id": task.id,
            "title": task.title,
            "completed": task.completed
        }
    }


@app.post("/tasks")
def create_task(
    task_data: TaskCreate,
    database: DatabaseSession
):
    new_task = TaskModel(
        title=task_data.title,
        completed=False
    )

    database.add(new_task)
    database.commit()
    database.refresh(new_task)

    return {
        "message": "Task added successfully",
        "task": {
            "id": new_task.id,
            "title": new_task.title,
            "completed": new_task.completed
        }
    }
