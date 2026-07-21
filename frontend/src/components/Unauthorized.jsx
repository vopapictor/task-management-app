import {Link} from 'react-router-dom'
function Unauthorized(){
    return(
        <>
            <div className='container gap-4'>
                <h1 className='title text-[#f50f31]'>401 Error:Unauthorized acces!</h1>
                <p className='text'>Try to log in or make an account</p>
                <Link to='/login' className='button-general button'>Login Page</Link>
                <Link to='/signup' className='button-general button'>Signup Page</Link>
            </div>
        </>
    )
}
export default Unauthorized