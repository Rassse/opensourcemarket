import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { Feed } from "./pages/Feed";
import { Login } from "./pages/Login";
import { MapPage } from "./pages/MapPage";
import { Register } from "./pages/Register";
import { Settings } from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route element={<AppShell/>}>
        <Route path="/feed" element={<Feed/>}/>
        <Route path="/map" element={<MapPage/>}/>
        <Route path="/settings" element={<Settings/>}/>
      </Route>
      <Route path="*" element={<Navigate to="/feed" replace/>}/>
    </Routes>
  );
}