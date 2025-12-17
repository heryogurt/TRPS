import {Layout} from "antd";
import {Routes, Route} from "react-router-dom";

import Header from "./components/Header";

import Home from "./pages/home";
import SearchPage from "./pages/SearchPage";
import InsertPage from "./pages/InsertPage";
import DeletePage from "./pages/DeletePage";
import LoginPage from "./pages/LoginPage";
import SigninPage from "./pages/SigninPage";
import RoleSelectPage from "./pages/RoleSelectPage";
import TestPage from "./pages/TestPage";
import TeacherResultsPage from "./pages/TeacherPage";
import SearchVisualPage from "./pages/SearchVisualPage";
import InsertVisualPage from "./pages/InsertVisualPage";
import DeleteVisualPage from "./pages/DeleteVisualPage";
import ProfilePage from "./pages/ProfilePage";


const {Content} = Layout;

export default function App() {
    return (
        <Layout style={{minHeight: "100vh"}}>
            <Header/>
            <Content style={{maxWidth: 900, margin: "30px auto", padding: "0 20px"}}>
                <Routes>
                    <Route path="/" element={<Home/>}/>
                    <Route path="/topic/search" element={<SearchPage/>}/>
                    <Route path="/topic/insert" element={<InsertPage/>}/>
                    <Route path="/topic/delete" element={<DeletePage/>}/>
                    <Route path="/login" element={<LoginPage/>}/>
                    <Route path="/signin/:role" element={<SigninPage/>}/>
                    <Route path="/signin" element={<SigninPage/>}/>
                    <Route path="/register/role" element={<RoleSelectPage/>}/>
                    <Route path="/register/:role" element={<SigninPage/>}/>
                    <Route path="/test/:topic" element={<TestPage/>}/>
                    <Route path="/teacher/results" element={<TeacherResultsPage/>}/>
                    <Route path="/visual/search" element={<SearchVisualPage/>}/>
                    <Route path="/visual/insert" element={<InsertVisualPage/>}/>
                    <Route path="/visual/delete" element={<DeleteVisualPage/>}/>
                    <Route path="/profile" element={<ProfilePage/>}/>
                </Routes>
            </Content>
        </Layout>
    );
}