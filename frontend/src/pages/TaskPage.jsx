import { useState,useEffect } from "react"
import Unauthorized from "../components/Unauthorized"
import Navbar from "../components/Navbar"
import Error from "../components/Error"
async function get_tasks(url){
            const response = await fetch(url,{
                "method":"GET",
                "headers":{
                    "Authorization":`Bearer ${sessionStorage.getItem("token")}`,
                    "Content-Type":"application/json"
                }
            })
            let task_array= await response.json()
            let tasks= task_array.tasks
            console.log(tasks)
            return tasks
        }
async function post_task(url,name,description){
    const response=await fetch(url,{
        "method":"POST",
        "headers":{
            "Authorization":`Bearer ${sessionStorage.getItem("token")}`,
            "Content-Type":"application/json"
        },
        body:JSON.stringify({"name":name,"description":description})
    })
    const task = await response.json()
    
    if(response.ok){
        return {"task":task,"error":null}
    }
        
    else{
        let error=await task.detail
        let error_message=""
        if(error[0].loc[1]==="name")
            error_message="Name must be between 2-60 chararcters long"
        if(error[0].loc[1]==="description")
            error_message="Description must be at least 2 characters long"

        return {"task":null,"error":error_message}
    }
}
async function delete_task(url){
    const response=await fetch(url,{
        "method":"DELETE",
        "headers":{
            "Authorization":`Bearer ${sessionStorage.getItem("token")}`,
            "Content-Type":"application/json"
        }
    })
}
async function update_task(url,name=null,description=null,finished=false){
    const response =await fetch(url,{
        "method":"PATCH",
        "headers":{
            "Authorization":`Bearer ${sessionStorage.getItem("token")}`,
            "Content-Type":"application/json"
        },
        "body":JSON.stringify({"name":name,"description":description,"finished":finished})
    })
}

function TaskPage(){
    const [firstLoad,SetFirstLoad]=useState(false)
    const [tasks,setTasks]=useState([])
    const [authorized,SetAuthorized]=useState(null)
    const [taskName,SetTaskName]=useState(null)
    const [taskDescription,setTaskDescription]=useState(null)
    const [updateName,setUpdateName]=useState(null)
    const [updateDescription,setUpdateDescription]=useState(null)
    const [error,setError]=useState(false)
    const [errorMessage,setErrorMessage]=useState(null)
    function Task(props){
        const [finished,setFinished]=useState(props.finished)
        return(
            <div className={finished?"grid grid-cols-2 mt-7 bg-linear-to-t from-[#333b5a] to-[#3d466b] text-wrap rounded-2xl shadow-2xl py-4":"grid grid-cols-2 mt-7 bg-linear-to-b from-[#475380] to-[#3d466b] text-wrap rounded-2xl shadow-2xl py-4"}>
                <div className="ml-4 ">
                    <h3 contentEditable={false} className={finished?"text text-balance line-through decoration-black text-slate-400":"text text-balance"} >{props.name}</h3>
                    <p contentEditable={false} className={finished?"text2 text-balance truncate text-slate-400":"text2 text-balance truncate"} onChange={(e)=>{
                        setUpdateDescription(e.target.value)
                    }}>{props.description}</p>
                     
                </div>
                <div className="justify-self-end">
                    <input type="checkbox" className=" accent-indigo-500 w-7 h-7 mr-4 self-center " checked={finished}  onChange={async (e)=>{
                        if(finished)
                             setFinished(false)
                        else  setFinished(true)
                        console.log(e.target.checked)
                        await update_task(`http://127.0.0.1:8000/tasks${props.id}`,props.name,props.description,e.target.checked)
                    }}></input>
                    <button className="delete-button button-general px-2 py-4 mr-4" onClick={()=>{
                        console.log(props.key)
                        delete_task(`http://127.0.0.1:8000/tasks/${props.id}`)
                        let index
                        for (let i=0;i<tasks.length;i++)
                            if (tasks[i].id===props.id){
                                index=i
                                break
                            }
                                
                        setTasks([...tasks.slice(0,index),...tasks.slice(index+1)])
                    }}>Delete</button>
                </div>
                
               
            </div>
        )   
    }
    useEffect(()=>{
        async function f(){
            const t= await get_tasks("http://127.0.0.1:8000/tasks")
            if (t===undefined)
                SetAuthorized(false)
            else SetAuthorized(true)
            setTasks(t)
        }
        if (!firstLoad){
            f()
            SetFirstLoad(true)
        }
    },[tasks])
    return(
        <>
        {authorized? 
            <div>
                <Navbar></Navbar>
                <Error show={error} message={errorMessage} close={()=>{setError(false)}}></Error>
                <div className="container">
                <div>
                    <h1 className="title mb-6">Welcome back, {sessionStorage.getItem("username")}!</h1>
                    <h1 className="text">New task:</h1>
                </div>
                <div className="flex gap-3.5">
                    <input type="text2" id="tname" placeholder="Enter a task name" onChange={(e)=>{
                    SetTaskName(e.target.value)
                    }}></input>
                    <input type="text" id="tdescription" placeholder="Enter a task description" onChange={(e)=>{
                        setTaskDescription(e.target.value)
                    }}></input>
                    <button className="button button-general py-4 px-2" onClick={async ()=>{
                        const result=await post_task("http://127.0.0.1:8000/tasks",taskName,taskDescription)
                        const new_task=result.task
                       if(new_task){
                            setTasks([...tasks,new_task])
                            document.getElementById("tname").value=null
                            document.getElementById("tdescription").value=null
                            SetTaskName(null)
                            setTaskDescription(null)
                        }else{
                            setError(true)
                            setErrorMessage(result.error)
                        }
                       
                       
                       
                       
                        

                    }}>Add task</button>
                </div>
                
                {tasks.length>0 ? tasks.map(task=>(
                    <Task description = {task.description} name={task.name} key={task.id} id={task.id} finished={task.finished}></Task>
                )) : <h1 className="text2">No tasks yet...</h1>}
            </div>

            </div>
            
            :<Unauthorized></Unauthorized>
        }
            
        </>
    )
}
export default TaskPage