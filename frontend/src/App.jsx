import { useState,useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import TaskPage from './pages/TaskPage'
import UserSettings from './pages/UserSettings'
import Home from './pages/Home'


function App() {
  const [error,setError]=useState(false)
  //if(sessionStorage.getItem("error"))
    //setError(true)
  useEffect(()=>{
    if(sessionStorage.getItem("error"))
        setError(true)
  },[])
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element ={<Login></Login>}></Route>
          <Route path="/login" element ={<Login></Login>}></Route>
          <Route path="/signup" element={<Signup></Signup>}></Route>
          <Route path="/tasks" element={<TaskPage></TaskPage>}></Route>
          <Route path="/settings" element={<UserSettings></UserSettings>}></Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
