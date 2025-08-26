import { iAction, iPlayer, iRoom, iWinner } from "../../interface/common"
import { uid } from "../../utils/helper";
import store from "../store";

const initialState: iRoom = {
    gameMode: "",
    joinedPlayers: [],
    maxPlayers: 0,
    roomId: "",
    roomUid: "",
    hostId: "",
    gameStarted: false,
    currentTurn: ""
}

export const roomReducer = (state: iRoom = initialState, action: iAction)=>{
    switch(action.type){
        case "SET_ROOM_DATA":
            return {
                ...state,
                ...action.payload
            }
        case "UPDATE_WINNER":
            let w = <iWinner>action.payload
            return {
                ...state,
                ...w
            }
        case 'UPDATE_TURN':
            return {
                ...state,
                currentTurn: action.payload
            }
        case "UPDATE_JOINDED_PLAYERS":
            let oldData = JSON.parse(JSON.stringify(state.joinedPlayers)) as iPlayer[];
            let newData = <iPlayer[]>action.payload;
            newData.forEach((x)=>{
                let index: number = oldData.findIndex((y)=>{return y.uid === x.uid});
                if(index > -1){
                    oldData[index] = x
                }else{
                    oldData = [...oldData, x]
                }
            });
            return {
                ...state,
                joinedPlayers: oldData
            }
        case "SET_GAME_FRIENDS":
            return {
                ...state,
                friendsDetails: [...action.payload]
            }
        case "UPDATE_PLAYER_SCORE":
            let st = store.getState();
            let players = JSON.parse(JSON.stringify(state.joinedPlayers)) as iPlayer[];
            let userIndex = players.findIndex((x)=>{return x.uid === st.user.user.uid});
            if(userIndex > -1){
                players[userIndex].score = action.payload;
            }
            return {
                ...state,
                joinedPlayers: players
            }
        case "RESET_ROOM":
            return initialState
        default:
            return state
    }
}