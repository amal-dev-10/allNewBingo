import { User } from "firebase/auth"
import { iAlert, iGameFriendDetail, iHistory, iLoader, iPlayer, iRoom, iStats, iUser, iWinner } from "../../interface/common"

export const selectMenuAction = (payload: string)=>{
    return{
        type: "SELECT_MENU",
        payload: payload
    }
}

export const triggerAlertAction = (payload: iAlert)=>{
    return{
        type: "SHOW_ALERT",
        payload: payload
    }
}

export const showLoaderAction = (payload: boolean)=>{
    return{
        type: "SHOW_LOADER",
        payload: {show: payload}
    }
}

export const setLoggedUserAction = (payload: iUser | null)=>{
    return {
        type: "SET_USER",
        payload: payload
    }
}

export const setSelectLobbyMenuAction = (payload: string)=>{
    return {
        type: "SELECT_LOBBY_MENU",
        payload: payload
    }
}

export const setRoomDataAction = (payload: iRoom)=>{
    return {
        type: "SET_ROOM_DATA",
        payload: payload
    }
}

export const resetRoomAction = ()=>{
    return {
        type: "RESET_ROOM",
        payload: ""
    }
}

export const updateJoinedPlayersAction = (payload: iPlayer[])=>{
    return {
        type: "UPDATE_JOINDED_PLAYERS",
        payload: payload
    }
}

export const updatePlayerScoreAction = (payload: number)=>{
    return {
        type: "UPDATE_PLAYER_SCORE",
        payload: payload
    }
}

export const updateWinnerAction = (payload: iWinner)=>{
    return {
        type: "UPDATE_WINNER",
        payload: payload
    }
}

export const updateTurnAction = (payload: string)=>{
    return {
        type: "UPDATE_TURN",
        payload: payload
    }
}

export const setGameHistoryAction = (payload: iHistory[])=>{
    return {
        type: "SET_GAME_HISTORY",
        payload: payload
    }
}

export const setStatsActions = (payload: iStats)=>{
    return {
        type: "SET_STATS",
        payload: payload
    }
}

export const setGameFriendAction = (payload: iGameFriendDetail[])=>{
    return {
        type: "SET_GAME_FRIENDS",
        payload: payload
    }
}