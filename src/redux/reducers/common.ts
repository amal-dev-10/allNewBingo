import { iAction, icommonReducer } from "../../interface/common"

const initialState: icommonReducer = {
    alert: {
        msg: "",
        trigger: false,
        duration: 3000
    },
    loader: {
        show: false
    },
    defeatGif: ["https://media.tenor.com/lKKf8kluHUIAAAAM/helpless-no-idea.gif","https://media.tenor.com/J1wg5kNhkPsAAAAC/nilavilli-crying.gif","https://media.tenor.com/hvBOj-XMtnUAAAAM/weird-expression-suraj-venjaramoodu.gif","https://media.tenor.com/zBxZWd1k_aUAAAAM/cry-crying.gif","https://media.tenor.com/OVpdyjbY3o8AAAAM/sad-face-action-hero-biju.gif"],
    winnerGif: ["https://media.tenor.com/608FHtn3zXEAAAAM/pulival-kalyanam-manavalan.gif","https://media.tenor.com/kdayI8qGBmEAAAAM/ee-enneyano-nee-...-salim-kumar.gif","https://media.tenor.com/KHlj3kVCUTkAAAAM/surajdance-ayyopoyeayyayopoye.gif","https://media.tenor.com/K8JNOIPoIh0AAAAM/suraj-kaaryasthan.gif","https://media.tenor.com/caHOmlODkzsAAAAM/suraj-karyasthan.gif"]
}

export const commonReducer = (state: icommonReducer = initialState, action: iAction)=>{
    switch(action.type){
        case "SHOW_ALERT":
            return {
                ...state,
                alert:{
                    ...state.alert,
                    ...action.payload
                }
            }
        case "SHOW_LOADER":
            return {
                ...state,
                loader: {
                    ...state.loader,
                    ...action.payload
                }
            }
        default:
            return state
    }
}