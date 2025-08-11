import { combineReducers } from "@reduxjs/toolkit";
import  userReducer  from "./user/userSlice";
import thesisSlice from "./thesis/thesisSlice";
import departmentSlice from "./department/departmentSlice";
import advisorSlice from "./advisor/advisorSlice";
import roleSlice from "./role/roleSlice";
import majorSlice from "./major/majorSlice";
import facultySlice from "./faculty/facultySlice";


const rootReducer = combineReducers({
  user: userReducer,
  thesis:thesisSlice,
  department:departmentSlice,
  advisor:advisorSlice,
  role:roleSlice,
  major:majorSlice,
  faculty:facultySlice,
});

export default rootReducer;