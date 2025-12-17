import { Card, Button, Typography } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

export default function RoleSelectPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        padding: "40px 16px",
      }}
    >
      <Card style={{ width: 520 }}>
        <Title level={2} style={{ textAlign: "center", marginBottom: 16 }}>
          Регистрация
        </Title>



        <div
          style={{
            display: "flex",
            gap: 16,
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <Card
            hoverable
            style={{ width: 220 }}
            onClick={() => navigate("/register/student")}
          >
            <div style={{ textAlign: "center" }}>
              <UserOutlined style={{ fontSize: 32, marginBottom: 12 }} />
              <Title level={4}>Я студент</Title>
              <Text type="secondary">
                Имя, фамилия и группа для учёта результатов тестов.
              </Text>
            </div>
          </Card>
        </div>

        <div style={{ marginTop: 24, textAlign: "center" }}>
          <Button type="link" onClick={() => navigate("/login")}>
            Уже есть аккаунт? Войти
          </Button>
        </div>
      </Card>
    </div>
  );
}