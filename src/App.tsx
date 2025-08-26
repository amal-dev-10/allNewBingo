import React, { useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import AuthScreen from './screen/AuthScreen';
import { connect } from 'react-redux';
import Alert from './components/Alert';
import Loader from './components/Loader';
import { User, onAuthStateChanged } from 'firebase/auth';
import { setLoggedUserAction } from './redux/actions';
import { auth } from './firebase';
import { iUser } from './interface/common';
import SplashScreen from './screen/SplashScreen';
import Home from './screen/Home';
import { serializeUser } from './utils/helper';
import MatchMaking from './components/MatchMaking';
import Game from './screen/Game';

type props = {
  show: boolean,
  setUser: any,
  user: User
}

function App({show, setUser, user}: props) {
  // const nav = useNavigate()
  //   useEffect(()=>{
  //       if(user){ 
  //           nav("/dashboard");
  //           console.log("logged in");
  //       }else{
  //           nav("/");
  //           console.log("logged off");
  //       }
  //   }, [user]);

  //   useEffect(()=>{
  //       onAuthStateChanged(auth, (user)=>{
  //           if(user?.uid){
  //               setUser(serializeUser(user));
  //           }else{
  //               setUser(null)
  //           }
  //       })
  //   }, []);
  return (
    <div className="App">
      <BrowserRouter>
        <SplashScreen/>
        <Routes>
          {/* <Route Component={SplashScreen} path='/'/> */}
          <Route Component={AuthScreen} path='/'/>
          <Route Component={Home} path='/dashboard'/>
          <Route Component={MatchMaking} path='/matchMaking/:id'/>
        </Routes>
      </BrowserRouter>
      <Alert/>
      {
        show &&
        <Loader/>
      }
    </div>
  );
}

const mapStateToProps = (state: any)=>({
  show: state.common.loader.show,
  user: state.user.user
});

const mapDispatchToProps = (dispatch: any)=>({
  setUser: (user: iUser | null)=>{dispatch(setLoggedUserAction(user))}
})

export default connect(mapStateToProps, mapDispatchToProps)(App);
