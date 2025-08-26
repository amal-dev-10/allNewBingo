import React, { useEffect, useState } from 'react'
import '../style/AuthScreen.css'
import TextBox from '../components/TextBox'
import { connect } from 'react-redux'
import { iLoginMenu, iResponse } from '../interface/common'
import Button from '../components/Button'
import { iAnonymous, iLoginUser, iNewAccount } from '../interface/auth'
import { navigateAuthMenu, showAlert, showLoading } from '../utils/helper'
import { anonymousUserAccount, createNewAccount, loginUserAccount } from '../firebase/service'

type props = {
  menuData: iLoginMenu[]
}

function AuthScreen({menuData}: props) {
  const [activeMenu, setActiveMenu] = useState('' as string);
  
  useEffect(()=>{
    let data = menuData.find((x)=>{return x.active});
    setActiveMenu(data?.id || "")
  }, [menuData]);
  return (
    <div className='screenContainer authScreen'>
        <div className='designBackground'>
        </div>
        <div className="content">
          <div className="top">
            <div className="menuDiv">
              {
                menuData?.map((x, i: number)=>{
                  return (
                    <span className={`menu ${x.active ? 'active' : ''}`} key={"menu" + i} onClick={()=>{navigateAuthMenu(x.id)}}>{x.name}</span>
                  )
                })
              }
            </div>
          </div>
          <div className="bottom">
              {
                activeMenu === "1" &&
                <CreateAccount/>
              }
              {
                activeMenu === "2" &&
                <Login/>
              }
              {
                activeMenu === "3" &&
                <Anonymous/>
              }
          </div>
        </div>
    </div>
  )
}

const CreateAccount = ()=>{
  const [newAccount, setNewAccount] = useState({} as iNewAccount & {reEnterPassword: string});
  
  const onValueChange = (value: string, key: string)=>{
    setNewAccount({...newAccount, [key]: value});
  }

  const startNewAccountProcess = async ()=>{
    let valid: boolean[] = [];
    if(newAccount.name && newAccount.email && newAccount.password && newAccount.reEnterPassword){
      if(newAccount.password.length >= 8){
        if(newAccount.password === newAccount.reEnterPassword){
          valid.push(true);
        }else{
          valid.push(false);
          showAlert("Passwords should be same", true);
        }
      }else{
        valid.push(false);
        showAlert("Password should be atleast 8 characters long", true);
      }
      if(newAccount.name.length >= 4){
        valid.push(true);
      }else{
        valid.push(false);
        showAlert("Name should be atleast 4 characters long", true);
      }
      const emailRegex = new RegExp(process.env.REACT_APP_EMAIL_REGEX || "");
      if(emailRegex.test(newAccount.email)){
        valid.push(true);
      }else{
        valid.push(false);
        showAlert("Enter a valid email Address", true);
      }
    }else{
      valid.push(false);
      showAlert("Fill all credentials", true);
    }
    if(valid.every((x)=>x)){
      let res: iResponse = await createNewAccount(newAccount);
      if(res.status === 200){
        setNewAccount({email: "", name: "", password: "", reEnterPassword: ""});
        navigateAuthMenu("2");
        showAlert("Sign up success. You can login now", true);
      }else{
        if(res.data.code === "auth/email-already-in-use"){
          showAlert("Sign up failed. User already exist", true);
        }else{
          showAlert("Sign up failed. Try again", true);
        }
      }
    }
  }

  
  return (
    <div className="createAccountDiv menuContainer">
      <TextBox
        placeholder='Enter your Name'
        width='60%'
        onChange={(val: string)=>{onValueChange(val, "name")}}
        value={newAccount?.name || ""}
      />
      <TextBox
        placeholder='Enter your email'
        width='60%'
        onChange={(val: string)=>{onValueChange(val, "email")}}
        value={newAccount?.email || ""}
      />
      <TextBox
        placeholder='Enter Password'
        width='60%'
        onChange={(val: string)=>{onValueChange(val, "password")}}
        value={newAccount?.password || ""}
      />
      <TextBox
        placeholder='Re enter password'
        width='60%'
        onChange={(val: string)=>{onValueChange(val, "reEnterPassword")}}
        value={newAccount?.reEnterPassword || ""}
      />
      <span className='buttonWrapper'>
        <Button width='40%' text='Create' onClick={()=>{startNewAccountProcess()}}/>
      </span>
    </div>
  )
}

const Login = ()=>{
  const [loginUser, setLoginUser] = useState<iLoginUser>({email: "", password: ""});
  const onValueChange = (value: string, key: string)=>{
    setLoginUser({...loginUser, [key]: value});
  }

  const startLoginProcess = async ()=>{
    if(loginUser.email && loginUser.password){
      let res: iResponse = await loginUserAccount(loginUser);
      if(res.status === 200){
        showAlert("Log in successfull", true);
      }else{
        showAlert("Log in failed. Incorrect email or password", true);
      }
    }else{
      showAlert("Please enter your email and password", true)
    }
  }
  return (
    <div className='menuContainer loginContainer'>
      <TextBox
        placeholder='Enter your email'
        width='60%'
        onChange={(val: string)=>{onValueChange(val, "email")}}
        value={loginUser.email}
      />
      <TextBox
        placeholder='Enter your Password'
        width='60%'
        onChange={(val: string)=>{onValueChange(val, "password")}}
        value={loginUser.password}
      />
      <span className='buttonWrapper'>
        <Button width='40%' text='LOGIN' onClick={()=>{startLoginProcess()}}/>
      </span>
    </div>
  )
}

const Anonymous = ()=>{
  const [anonymous, setAnonymous] = useState<iAnonymous>({name: ""});
  const onValueChange = (value: string, key: string)=>{
    setAnonymous({...anonymous, [key]: value});
  }
  const startAnonymousProcess = async ()=>{
    if(anonymous.name){
      if(anonymous.name.length >= 3){
        let res: iResponse = await anonymousUserAccount(anonymous);
        if(res.status === 200){

        }else{
          showAlert("Guest login failed. Try again", true);
        }
      }else{
        showAlert("Name should be three or more characters long", true);
      }
    }else{
      showAlert("Please enter your name", true);
    }
  }
  return (
    <div className='menuContainer anonymousContainer'>
      <TextBox
        placeholder='Enter your Name'
        width='60%'
        onChange={(val: string)=>{onValueChange(val, "name")}}
        value={anonymous.name}
      />
      <span className='buttonWrapper'>
        <Button width='40%' text='Play as guest' onClick={()=>{startAnonymousProcess()}}/>
      </span>
    </div>
  )
}

const mapStateToProps = (state: any)=>({
  menuData: state.authScreen.menuData
})

const mapDispatchToProps = (dispatch: any)=>({
  // setUser: (user: User)=>{dispatch(setLoggedUserAction(user))}
})

export default connect(mapStateToProps, mapDispatchToProps)(AuthScreen)