import { combineReducers } from '@reduxjs/toolkit';
import { LoginReducer } from './Login';
import { commonReducer } from './common';
import { userReducer } from './user';
import { lobbyReducer } from './lobby';
import { roomReducer } from './room';
import { profileReducer } from './Profile';

const rootReducer = combineReducers({
  authScreen: LoginReducer,
  common: commonReducer,
  user: userReducer,
  lobby: lobbyReducer,
  room: roomReducer,
  profile: profileReducer
});

export default rootReducer;