import { User } from "firebase/auth"
import { iAction, iUser } from "../../interface/common"

type props = {
    user: null | iUser
}

const initialState: props = {
    user: null
}

export const userReducer = (state: props = initialState, action: iAction)=>{
    switch(action.type){
        case "SET_USER":
            return {
                ...state,
                user: {...state.user, ...action.payload}
            }
        default:
            return state
    }
}