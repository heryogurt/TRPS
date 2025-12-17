import {Layout, Menu, Button} from "antd";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {isLoggedIn, getCurrentUser} from "../utils/auth";


const {Header: AntHeader} = Layout;

export default function Header() {
    const location = useLocation();
    const navigate = useNavigate();
    const user = getCurrentUser();

    const selectedKey = location.pathname === "/" ? "/" : location.pathname;

    return (
        <AntHeader
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#fff",
                padding: "0 24px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
        >
            <Menu
                mode="horizontal"
                selectedKeys={[selectedKey]}
                style={{ flex: 1, fontSize: 16 }}
            >
                <Menu.Item key="/">
                    <Link to="/">Главная</Link>
                </Menu.Item>

                {isLoggedIn() && (
                    <>
                        <Menu.Item key="/topic/search">
                            <Link to="/topic/search">Поиск</Link>
                        </Menu.Item>
                        <Menu.Item key="/topic/insert">
                            <Link to="/topic/insert">Вставка</Link>
                        </Menu.Item>
                        <Menu.Item key="/topic/delete">
                            <Link to="/topic/delete">Удаление</Link>
                        </Menu.Item>
                    </>
                )}

                {user && user.role === "teacher" && (
                    <Menu.Item key="/teacher/results">
                        <Link to="/teacher/results">Результаты</Link>
                    </Menu.Item>
                )}
            </Menu>

            {!user ? (
                <Link to="/login">
                    <Button type="primary">Войти</Button>
                </Link>
            ) : (
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                    }}
                >
                    <Link to="/profile" style={{ display: "block" }}>
                        <div
                            style={{
                                textAlign: "right",
                                lineHeight: 1.15,
                                cursor: "pointer",
                                padding: "4px 6px",
                                borderRadius: 6,
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = "#f5f5f5")}
                            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        >
                            <div style={{ fontWeight: 600, color: "#000" }}>
                                {user.first_name} {user.second_name}
                                {user.surname ? ` ${user.surname}` : ""}
                            </div>
                            <div style={{ fontSize: 12, color: "#888" }}>
                                {user.role === "student"
                                    ? `Студент, группа ${user.group_code}`
                                    : "Преподаватель"}
                            </div>
                        </div>
                    </Link>

                    <Button
                        onClick={() => {
                            localStorage.removeItem("user");
                            navigate("/");
                        }}
                    >
                        Выйти
                    </Button>
                </div>
            )}
        </AntHeader>
    );
}