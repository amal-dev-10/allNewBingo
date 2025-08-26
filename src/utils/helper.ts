import { User } from "firebase/auth";
import { selectMenuAction, showLoaderAction, triggerAlertAction } from "../redux/actions"
import store from "../redux/store"
import { iUser } from "../interface/common";
import { useNavigate as navigate } from "react-router-dom";

export const createRoomExpense: number = 0;
export const joinRoomExpense: number = 0;


export const showAlert = (msg: string, trigger: boolean, duration: number = 3000)=>{
    store.dispatch(triggerAlertAction({
        msg: msg,
        duration: duration,
        trigger: trigger
    }));
}

export const generateResponse = (status: number, msg: string, data: any = {})=>{
    return {
        status: status,
        msg: msg,
        data: data
    }
}

export const showLoading = (show: boolean)=>{
    store.dispatch(showLoaderAction(show));
}

export const navigateAuthMenu = (id: string)=>{
    store.dispatch(selectMenuAction(id));
}

export const serializeUser = (user: User)=>{
    return {
        name: user.displayName || "",
        email: user?.email,
        uid: user.uid,
        photoUrl: user?.photoURL,
        isAnonymous: user?.isAnonymous
    }
}

export const screenNavigate = (route: string)=>{
    let nav = navigate();
    nav(route);
}

export const uid = function(){
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export const generateRoomId = ()=>{
    let num = new Date().getTime();
    let st1 = num.toString().slice(0, 2);
    let st2 = Math.floor(Math.random() * 999).toString();
    return st1 + st2
}

export const getRandomizedArray = (n: number): number[] => {
    const arr: number[] = [];
    for (let i = 1; i <= n; i++) {
      arr.push(i);
    }
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

export const getArrayOfNumbers = (n: number): number[] => {
    const arr: number[] = [];
    for (let i = 1; i <= n; i++) {
      arr.push(i);
    }
    return arr;
}

export const sortArrayOfObjects = (arrayOfObjects: any[], key: string)=>{
    const sortedArray = arrayOfObjects.sort((a, b) => {
        const nameA = a[key].toLowerCase();
        const nameB = b[key].toLowerCase();
        
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
        return 0;
    });
    return sortedArray
}