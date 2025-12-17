import { useEffect, useState } from "react";
import { Card, Typography, Button, Descriptions, Table, Form, Input, message, Space } from "antd";
import { getCurrentUser, isLoggedIn } from "../utils/auth";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;

interface StudentResultRow {
    id: number;
    topic: string;
    score: number;
    max_score: number;
    passed: boolean;
    created_at: string;
}

const topicRu = (t: string) =>
    t === "search" ? "Поиск" : t === "insert" ? "Вставка" : t === "delete" ? "Удаление" : t;

export default function ProfilePage() {
    const navigate = useNavigate();
    const [user] = useState(() => getCurrentUser());

    const [resultsLoading, setResultsLoading] = useState(false);
    const [results, setResults] = useState<StudentResultRow[]>([]);
    const [resultsError, setResultsError] = useState<string | null>(null);

    useEffect(() => {
        if (!user || user.role !== "student") return;
        setResultsLoading(true);
        setResultsError(null);

        const apiBase = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
        // id не показываем в профиле, но используем для запроса результатов
        const url = user?.id
            ? `${apiBase}/api/student/results?user_id=${user.id}`
            : `${apiBase}/api/student/results`;

        console.log("ProfilePage results fetch:", url, user);
        fetch(url)
            .then(async (res) => {
                if (!res.ok) {
                    const text = await res.text().catch(() => "");
                    console.error("student/results error", res.status, text);
                    throw new Error("Не удалось загрузить результаты");
                }
                return res.json();
            })
            .then((data) => setResults(data.results || data || []))
            .catch((e: any) => setResultsError(e.message))
            .finally(() => setResultsLoading(false));
    }, [user?.id, user?.role]);

    if (!isLoggedIn() || !user) {
        navigate("/login");
        return null;
    }

    return (
        <div style={{ maxWidth: 700, margin: "40px auto" }}>
            <Card bordered>
                <Title level={2} style={{ marginBottom: 20 }}>
                    Профиль пользователя
                </Title>

                <Descriptions bordered column={1} size="middle">
                    <Descriptions.Item label="Фамилия">
                        {user.second_name}
                    </Descriptions.Item>

                    <Descriptions.Item label="Имя">
                        {user.first_name}
                    </Descriptions.Item>

                    {user.surname && (
                        <Descriptions.Item label="Отчество">
                            {user.surname}
                        </Descriptions.Item>
                    )}

                    <Descriptions.Item label="Роль">
                        {user.role === "student" ? "Студент" : "Преподаватель"}
                    </Descriptions.Item>

                    {user.role === "student" && (
                        <Descriptions.Item label="Группа">
                            {user.group_code}
                        </Descriptions.Item>
                    )}

                </Descriptions>

                {/* Результаты студента */}
                {user.role === "student" && (
                    <div style={{ marginTop: 24 }}>
                        <Title level={4} style={{ marginBottom: 12 }}>Мои результаты</Title>

                        {resultsError && (
                            <div style={{ color: "crimson", marginBottom: 8 }}>{resultsError}</div>
                        )}

                        <Table<StudentResultRow>
                            loading={resultsLoading}
                            dataSource={results}
                            rowKey="id"
                            bordered
                            pagination={{ pageSize: 5 }}
                            columns={[
                                {
                                    title: "Тема",
                                    dataIndex: "topic",
                                    key: "topic",
                                    render: (t: string) => topicRu(t),
                                },
                                {
                                    title: "Результат",
                                    key: "result",
                                    render: (_: any, row: StudentResultRow) =>
                                        `${row.score}/${row.max_score} — ${row.passed ? "Пройдено" : "Не пройдено"}`,
                                },
                                {
                                    title: "Дата прохождения",
                                    dataIndex: "created_at",
                                    key: "created_at",
                                    sorter: (a: StudentResultRow, b: StudentResultRow) =>
                                        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
                                    render: (d: string) =>
                                        new Date(d).toLocaleString("ru-RU"),
                                },
                            ]}
                        />
                    </div>
                )}

                {/* Редактирование профиля преподавателя */}
                {user.role === "teacher" && (
                    <div style={{ marginTop: 24 }}>
                        <Title level={4} style={{ marginBottom: 12 }}>Редактировать профиль</Title>
                        <Form
                            layout="vertical"
                            initialValues={{
                                first_name: user.first_name,
                                second_name: user.second_name,
                                surname: user.surname,
                                email: user.email,
                            }}
                            onFinish={(vals) => {
                                // пока без бэка — просто показываем тост
                                message.success("Изменения сохранены (пока только локально)");
                                const updated = { ...user, ...vals };
                                localStorage.setItem("user", JSON.stringify(updated));
                                navigate(0); // обновить страницу
                            }}
                        >
                            <Form.Item label="Фамилия" name="second_name" rules={[{ required: true }]}>
                                <Input />
                            </Form.Item>
                            <Form.Item label="Имя" name="first_name" rules={[{ required: true }]}>
                                <Input />
                            </Form.Item>
                            <Form.Item label="Отчество" name="surname">
                                <Input />
                            </Form.Item>
                            <Form.Item label="Email" name="email" rules={[{ required: true, type: "email" }]}>
                                <Input />
                            </Form.Item>

                            <Space style={{ marginTop: 8 }}>
                                <Button type="primary" htmlType="submit">Сохранить</Button>
                            </Space>
                        </Form>
                    </div>
                )}

                <div style={{ marginTop: 24, textAlign: "right" }}>
                    <Button
                        danger
                        onClick={() => {
                            localStorage.removeItem("user");
                            navigate("/");
                        }}
                    >
                        Выйти из аккаунта
                    </Button>
                </div>
            </Card>
        </div>
    );
}