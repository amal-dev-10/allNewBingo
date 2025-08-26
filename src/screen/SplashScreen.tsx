import React, { useEffect } from 'react'
import { screenNavigate, serializeUser } from '../utils/helper';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { setLoggedUserAction } from '../redux/actions';
import { iUser } from '../interface/common';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getMyAccount } from '../firebase/service';

type props = {
    show: boolean,
    setUser: any,
    user: iUser
}

function SplashScreen({setUser, show, user}: props) {

    const nav = useNavigate()
    useEffect(()=>{
        if(user){ 
            nav("/dashboard");
        }else{
            nav("/");
        }
    }, [user?.uid]);

    useEffect(()=>{
        const unSubscribe = onAuthStateChanged(auth, async (user)=>{
            if(user?.uid){
                setUser(serializeUser(user));
                await getMyAccount(user.uid);
            }else{
                setUser(null)
            }
        });

        return ()=> unSubscribe();
    }, []);

  return (
    <div style={{display: "none"}}></div>
  )
}

const mapStateToProps = (state: any)=>({
    show: state.common.loader.show,
    user: state.user.user
});

const mapDispatchToProps = (dispatch: any)=>({
    setUser: (user: iUser | null)=>{dispatch(setLoggedUserAction(user))}
})

export default connect(mapStateToProps, mapDispatchToProps)(SplashScreen)