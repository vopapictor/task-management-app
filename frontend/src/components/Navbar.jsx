import {Link } from 'react-router-dom'
function logout(){
         sessionStorage.clear()
}
function Navbar(){
    return (
        <>
            <div className='flex flex-row justify-end gap-5 px-4 py-4 mb-4'>
                <Link to='/tasks' className='nav_link font-bold text-3xl'>Tasks</Link>
                <Link to='/settings' className='nav_link font-bold text-3xl' >Settings</Link>
                <Link to='/login' className='nav_link font-bold text-3xl' onClick={()=>{
                    logout()
                }}>Logout</Link>
                <Link to='/signup' className='nav_link font-bold text-3xl' onClick={()=>{logout()}}>New Account</Link>
            </div>
        </>
    )
}
export default Navbar