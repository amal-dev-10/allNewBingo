import { iAction, iHistory, iLoginMenu, iStats } from "../../interface/common"

type props = {
    gameHistory: iHistory[],
    stats?: iStats
}

const initialState: props = {
    gameHistory: [],
}

export const profileReducer = (state: props = initialState, action: iAction)=>{
    switch(action.type){
        case "SET_STATS":
            return {
                ...state,
                stats: {
                    ...action.payload
                }
            }
        case "SET_GAME_HISTORY":
            return {
                ...state,
                gameHistory: [...action.payload]
            }
        default:
            return state
    }
}