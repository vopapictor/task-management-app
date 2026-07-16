from pydantic import BaseModel,Field
from sqlalchemy import Column,Integer,ForeignKey,String,Boolean
from sqlalchemy.orm import relationship,declarative_base

class User(BaseModel):
    username:str=Field(min_length=2,max_length=50)
    password:str=Field(min_length=8)
class UserResponse(BaseModel):
    id:int=Field(ge=1)
    username:str=Field(min_length=2,max_length=50)
class UserUpdate(BaseModel):
     username:str|None=Field(min_length=2,max_length=50,default=None)
     password:str|None=Field(min_length=8,default=None)
     
class Task(BaseModel):
    name:str=Field(min_length=2,max_length=60)
    description:str=Field(min_length=2)

class TaskUpdate(BaseModel):
    name:str|None=Field(default=None,min_length=2,max_length=60)
    description:str|None=Field(default=None,min_length=2,max_length=60)
    finished:bool|None=None

class TaskResponse(Task):
    id:int=Field(ge=1)
    finished:bool=False

Base=declarative_base()

class User_Db(Base):
    __tablename__="users"
    id=Column(Integer,index=True,primary_key=True)
    username=Column(String)
    password=Column(String)
    tasks=relationship("Task_Db")

class Task_Db(Base):
    __tablename__="tasks"
    id=Column(Integer,primary_key=True,index=True)
    name=Column(String)
    description=Column(String)
    finished=Column(Boolean,default=False)
    user_id=Column(ForeignKey("users.id"))