from fastapi import FastAPI,HTTPException,Depends,status
from typing import Annotated
from fastapi.security import OAuth2PasswordBearer,OAuth2PasswordRequestForm
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker,Session
from models import Base,User_Db,User,UserResponse,UserUpdate,Task_Db,Task,TaskResponse,TaskUpdate
from pwdlib import PasswordHash
import jwt
from jwt import InvalidTokenError
from datetime import timedelta,datetime
from dotenv import load_dotenv
import os
from fastapi.middleware.cors import CORSMiddleware


engine=create_engine("sqlite:///database.db")
SessionLocal=sessionmaker(bind=engine,autoflush=False,autocommit=False)
Base.metadata.create_all(engine)
load_dotenv()
SECRET_KEY=os.getenv("SECRET_KEY")
ALGORITHM=os.getenv("ALGORITHM")

oauth2_bearer=OAuth2PasswordBearer(tokenUrl="/login")
def get_db():
    db=SessionLocal()
    try:
        yield db
    finally:
        db.close()


def hash_password(password:str):
    return PasswordHash.hash(PasswordHash.recommended(),password)

def verify_password(password:str,hashed_password):
    return PasswordHash.verify(PasswordHash.recommended(),password,hashed_password)

def create_token(username:str,user_id:int,expire_time:timedelta):
    expires=datetime.utcnow()+expire_time
    encode={"sub":username,"id":user_id,"exp":expires}
    return jwt.encode(encode,SECRET_KEY,ALGORITHM)

def get_user(token:str=Depends(oauth2_bearer)):
    try:
        payload=jwt.decode(token,key=SECRET_KEY,algorithms=[ALGORITHM])
        username:str=payload.get('sub')
        id:int=payload.get('id')
        if username is None or id is None:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="Token does not contain any user or id")
        return {"username":username,"id":id}
    except InvalidTokenError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="Invalid token")
   
app=FastAPI()
app.add_middleware(CORSMiddleware,allow_origins=["*"],allow_credentials=True,allow_methods=["*"],allow_headers=["*"],)
user_depends=Annotated[dict,Depends(get_user)]
db_depends=Annotated[Session,Depends(get_db)]

@app.get("/tasks",tags=["tasks"])
def get_user_tasks(user:user_depends,db:db_depends):
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="Eroare din get user tasks")
    user_db=db.query(User_Db).filter_by(id=user['id']).first()
    if not user_db:
        raise HTTPException(status.HTTP_404_NOT_FOUND,detail="User not found")
    tasks=user_db.tasks
    return {"tasks":tasks}

@app.post("/tasks",tags=["tasks"])
def post_task(t:Task,user:user_depends,db:db_depends):
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="You are not authorized")
    
    author=db.query(User_Db).filter_by(username=user['username']).first()
    if author is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND,detail="This user does not exist")
    
    new_task=Task_Db(**t.model_dump())
    author.tasks.append(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task

@app.patch("/tasks/{task_id}",tags=["tasks"])
def update_task(new_task:TaskUpdate,task_id:int,user:user_depends,db:db_depends):
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="Eroare din get user tasks")
    task=db.query(Task_Db).filter_by(id=task_id).first()
    if not task:
        raise HTTPException(404,detail="Task not found")
    if not task.user_id == user['id']:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="You are not authorized")
    t=new_task.model_dump(exclude_unset=True)
    for field,value in t.items():
        setattr(task,field,value)
    db.commit()
    db.refresh(task)
    return task

@app.delete("/tasks/{task_id}",tags=["tasks"])
def delete_task(task_id:int,user:user_depends,db:db_depends):
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="You are not authenticated")
    task=db.query(Task_Db).filter_by(id=task_id).first()
    if not task:
        raise HTTPException(404,detail="Task not found")
    if not task.user_id == user['id']:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="You are not authorized")
    db.delete(task)
    db.commit()

@app.post("/login",tags=["users"])
def login(formdata:OAuth2PasswordRequestForm=Depends(),db:Session=Depends(get_db)):
    user = db.query(User_Db).filter_by(username=formdata.username).first()
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND,detail="This user does not exist")
    if not verify_password(formdata.password,user.password):
        raise HTTPException(status.HTTP_400_BAD_REQUEST,detail="Wrong password")
    token=create_token(formdata.username,user.id,timedelta(minutes=30))
    return{"access_token":token,"token_type":"bearer","user_id":user.id}

@app.post("/signup",tags=["users"])
def signup(user:User,db:Session=Depends(get_db)):
    if db.query(User_Db).filter(User_Db.username==user.username).first():
        raise HTTPException(status.HTTP_400_BAD_REQUEST,detail="This username already exists!")
    new_user=User_Db(username=user.username,password=hash_password(user.password))
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    token=create_token(user.username,new_user.id,timedelta(minutes=30))
    return{"access_token":token,"token_type":"bearer","user_id":new_user.id}

@app.delete("/user/{user_id}",tags=["users"])
def delete_user(user_id:int,user:user_depends,db:db_depends):
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="You are not authorized")
    user_db=db.query(User_Db).filter_by(id=user['id']).first()
    if not user_db:
        raise HTTPException(404,detail="This user does not exist")
    if user_id==user['id']:
        tasks = user_db.tasks
        for task in tasks:
            db.delete(task)
            db.commit()
        db.delete(user_db)
        db.commit()
    else:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="You are not authorized")

@app.patch("/user/{user_id}",tags=["users"])
def update_user(user_id:int,update:UserUpdate,user:user_depends,db:Session=Depends(get_db)):
    if not user:
        raise HTTPException(401,detail="You are not authorized")
    user_db=db.query(User_Db).filter(User_Db.id==user_id).first()
    if not user_db:
        raise HTTPException(404,detail="This user does not exist")
    if user_id == user['id']:
        if update.password:
            user_db.password=hash_password(update.password)
        if update.username:
            user_db.username=update.username
        db.commit()
    else:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,detail="You are not authorized")