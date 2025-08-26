import { iAction, iLoginMenu } from "../../interface/common"

type props = {
    menuData: iLoginMenu[]
}

const initialState: props = {
    menuData: [
        {
            id: "1",
            name: "Create New Account",
            active: true
        },
        {
            id: "2",
            name: "Login",
            active: false
        },
        {
            id: "3",
            name: "Guest Login",
            active: false
        },
    ]
}

export const LoginReducer = (state: props = initialState, action: iAction)=>{
    switch(action.type){
        case "SELECT_MENU":
            let id = action.payload
            let d = state.menuData.map((x)=>{
                return {
                    ...x,
                    active: x.id === id ? true : false
                }
            });
            return {
                ...state,
                menuData: d
            }
        default:
            return state
    }
}