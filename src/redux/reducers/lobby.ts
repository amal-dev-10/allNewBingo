import { iAction, iLobbyMenu, iOption } from "../../interface/common"

export type iLobby = {
    menu: iLobbyMenu[],
    maxPlayerOptionList: iOption[],
    gameModeOptionList: iOption[]
}

const initialState: iLobby = {
    menu: [
        {
            id: "1",
            name: "play",
            selected: true
        },
        {
            id: "2",
            name: "ranks",
            selected: false
        },
        {
            id: "3",
            name: "friends",
            selected: false
        },
        {
            id: "4",
            name: "profile",
            selected: false
        },
    ],
    maxPlayerOptionList: [
        {
          label: "2",
          value: "2"
        },
        {
          label: "3",
          value: "3"
        },
        {
          label: "4",
          value: "4"
        },
        {
          label: "5",
          value: "5"
        },
    ],
    gameModeOptionList: [
        {
            label: "6x6",
            value: "6x6"
        },
        {
            label: "5x5",
            value: "5x5"
        },
        {
            label: "4x4",
            value: "4x4"
        },
    ]
}

export const lobbyReducer = (state: iLobby = initialState, action: iAction)=>{
    switch(action.type){
        case "SELECT_LOBBY_MENU":
            let id: string = action.payload;
            let d = state?.menu.map((x)=>{
                return {
                    ...x,
                    selected: x.id === id ? true : false
                }
            });
            return {
                ...state,
                menu: d
            }
        default:
            return state
    }
}